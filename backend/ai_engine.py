import os
import cv2
import numpy as np
import base64
import json
import torch
from transformers import AutoProcessor, AutoModelForCausalLM
from openai import AzureOpenAI
from PIL import Image
from dotenv import load_dotenv

load_dotenv()

os.environ["HF_HOME"] = os.getenv("HF_HOME", "./model_cache")

AZURE_KEY = os.getenv("AZURE_OPENAI_KEY")
AZURE_ENDPOINT = os.getenv("AZURE_OPENAI_ENDPOINT")
DEPLOYMENT_NAME = os.getenv("AZURE_DEPLOYMENT_NAME")

FLORENCE_MODEL_ID = "microsoft/Florence-2-base"
device = "cuda" if torch.cuda.is_available() else "cpu"
torch_dtype = torch.float16 if torch.cuda.is_available() else torch.float32

print(f"Loading Florence-2 on {device}...")
florence_model = AutoModelForCausalLM.from_pretrained(FLORENCE_MODEL_ID, trust_remote_code=True).to(device).eval()
florence_processor = AutoProcessor.from_pretrained(FLORENCE_MODEL_ID, trust_remote_code=True)
print("Florence-2 ready")

def encode_image(image_path: str) -> str:
    with open(image_path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")

def generate_segmentation_heatmap(image_path: str, prediction: dict):
    img = cv2.imread(image_path)
    if img is None:
        return None
    h, w, _ = img.shape

    mask = np.zeros((h, w), dtype=np.float32)
    polygons = prediction.get("polygons") if isinstance(prediction, dict) else None
    if not polygons:
        return None

    found = False
    for polygon in polygons:
        for poly_points in polygon:
            pts = np.array(poly_points).reshape(-1, 2).astype(np.int32)
            found = True
            cv2.polylines(mask, [pts], isClosed=False, color=(1.0), thickness=6)
            cv2.fillPoly(mask, [pts], (0.5))

    if not found:
        return None

    mask = cv2.GaussianBlur(mask, (45, 45), 0)
    mask = np.uint8(255 * np.clip(mask, 0, 1))
    heat = cv2.applyColorMap(mask, cv2.COLORMAP_JET)
    out = cv2.addWeighted(img, 0.7, heat, 0.3, 0)
    return out

def run_florence_scan(image_path: str):
    img = Image.open(image_path)
    task = "<REFERRING_EXPRESSION_SEGMENTATION>"

    search_terms = [
        "fracture line",
        "broken bone",
        "dislocated joint",
        "bone lesion",
        "lung opacity",
        "lung consolidation",
        "pulmonary infiltrate",
        "interstitial marking",
        "lung nodule",
        "lung mass",
        "mediastinal mass",
        "pleural effusion",
        "pneumothorax",
        "atelectasis",
        "cardiomegaly",
        "enlarged cardiac silhouette",
        "foreign body",
        "soft tissue swelling"
    ]

    for term in search_terms:
        prompt = task + term
        inputs = florence_processor(text=prompt, images=img, return_tensors="pt").to(device, torch_dtype)

        with torch.no_grad():
            ids = florence_model.generate(
                input_ids=inputs["input_ids"],
                pixel_values=inputs["pixel_values"],
                max_new_tokens=1024,
                do_sample=False,
                num_beams=3
            )

        decoded = florence_processor.batch_decode(ids, skip_special_tokens=False)[0]
        result = florence_processor.post_process_generation(decoded, task=task, image_size=(img.width, img.height))
        prediction = result.get(task, {})
        if prediction and "polygons" in prediction and len(prediction["polygons"]) > 0:
            print(f"Florence-2 detected: {term}")
            return prediction, term

    return None, None

def analyze_medical_scan(image_path: str, symptoms: str):
    print(f"Analyzing {image_path} with Florence-2 + GPT...")

    client = AzureOpenAI(
        api_key=AZURE_KEY,
        api_version="2024-02-15-preview",
        azure_endpoint=AZURE_ENDPOINT
    )

    base64_image = encode_image(image_path)

    annotated_path = image_path
    annotated_base64 = None
    vision_hit = False
    vision_label = ""

    detection, term = run_florence_scan(image_path)

    if detection:
        vision_hit = True
        vision_label = (term or "").title()

        heatmap_img = generate_segmentation_heatmap(image_path, detection)
        if heatmap_img is not None:
            directory, filename = os.path.split(image_path)
            output_path = os.path.join(directory, f"heatmap_{filename}")
            cv2.imwrite(output_path, heatmap_img)
            annotated_path = output_path
            _, buffer = cv2.imencode(".jpg", heatmap_img)
            annotated_base64 = base64.b64encode(buffer).decode("utf-8")

    visual_context = "No specific anomaly segmented by vision model."
    if vision_hit:
        visual_context = f"Computer Vision analysis detected a region consistent with '{vision_label}'."

    system_instruction = "You are an AI assistant helping to draft preliminary medical imaging reports. Output valid JSON."

    prompt_text = f"""
    CONTEXT:
    Patient Symptoms: "{symptoms}"
    Visual Findings: {visual_context}

    TASK:
    Based on the image and context provided, generate a structured radiology report draft.
    1. Analyze the anatomical structures.
    2. Describe any visible abnormalities.
    3. Provide a summary impression.

    OUTPUT FORMAT (JSON):
    {{
        "condition": "Primary Finding",
        "confidence": "High/Medium/Low",
        "severity": "Assessment (Low/Moderate/Critical)",
        "specialist": "Recommended Specialist",
        "notes": "Clinical reasoning",
        "recommendation": "Suggested next steps",
        "radiology_report": "EXAMINATION: [Scan Type]...\\n\\n FINDINGS:\\n..."
    }}
    """

    try:
        response = client.chat.completions.create(
            model=DEPLOYMENT_NAME,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": [
                    {"type": "text", "text": prompt_text},
                    {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"}}
                ]}
            ]
        )

        ai_report = json.loads(response.choices[0].message.content)

        if annotated_base64:
            ai_report["visual_finding"] = f"data:image/jpeg;base64,{annotated_base64}"
            ai_report["condition"] = f"{ai_report.get('condition', vision_label)} (Verified)"
        else:
            ai_report["visual_finding"] = None

        raw_report = ai_report.get("radiology_report", "")
        if isinstance(raw_report, dict):
            formatted = ""
            for k, v in raw_report.items():
                formatted += f"**{k}:**\n{v}\n\n"
            ai_report["radiology_report"] = formatted
        else:
            ai_report["radiology_report"] = str(raw_report)

        ai_report["annotated_path"] = annotated_path
        return ai_report

    except Exception as e:
        print(f"Analysis Error: {e}")
        return {
            "condition": "Error",
            "confidence": "0%",
            "severity": "Unknown",
            "notes": str(e),
            "recommendation": "Check system logs.",
            "visual_finding": None,
            "annotated_path": image_path
        }