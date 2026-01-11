from fastapi import FastAPI, HTTPException, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from passlib.context import CryptContext
from azure.storage.blob import BlobServiceClient
import shutil
import os
import uuid
from dotenv import load_dotenv

from database import create_user, get_user_by_email, save_scan_record, get_patient_history, delete_scan_record
from ai_engine import analyze_medical_scan

load_dotenv()

app = FastAPI()

AZURE_STORAGE_CONN_STR = os.getenv("AZURE_STORAGE_CONNECTION_STRING")
SCAN_CONTAINER_NAME = "scan"

storage_client = None
try:
    if AZURE_STORAGE_CONN_STR:
        storage_client = BlobServiceClient.from_connection_string(AZURE_STORAGE_CONN_STR)
        print("Connected to Azure Blob Storage")
    else:
        print("Warning: AZURE_STORAGE_CONNECTION_STRING not found in .env")
except Exception as e:
    print(f"Azure Storage Connection Failed: {e}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

password_hasher = CryptContext(schemes=["bcrypt"], deprecated="auto")

class SignupRequest(BaseModel):
    fullName: str
    email: str
    password: str
    organization: str

class LoginRequest(BaseModel):
    email: str
    password: str

@app.get("/")
def home():
    return {"message": "Drishti-X API is running securely"}

@app.post("/signup")
def signup(payload: SignupRequest):
    existing_user = get_user_by_email(payload.email)
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    encrypted_password = password_hasher.hash(payload.password)
    new_user = {
        "id": str(uuid.uuid4()),
        "fullName": payload.fullName,
        "email": payload.email,
        "password": encrypted_password,
        "organization": payload.organization,
        "role": "user"
    }

    create_user(new_user)
    return {"message": "User created successfully"}

@app.post("/login")
def login(payload: LoginRequest):
    user = get_user_by_email(payload.email)
    if not user or not password_hasher.verify(payload.password, user["password"]):
        raise HTTPException(status_code=400, detail="Invalid email or password")

    return {
        "message": "Login successful",
        "user": {
            "id": user.get("id"),
            "fullName": user["fullName"],
            "email": user["email"],
            "organization": user["organization"]
        }
    }

@app.get("/history/{user_id}")
async def history(user_id: str):
    records = get_patient_history(user_id)
    return {"records": records}

@app.post("/analyze")
async def analyze(
    file: UploadFile = File(...),
    symptoms: str = Form(...),
    user_id: str = Form(...)
):
    if not storage_client:
        raise HTTPException(status_code=500, detail="Azure Storage not configured.")

    temp_filename = f"temp_{uuid.uuid4()}_{file.filename}"
    with open(temp_filename, "wb") as out:
        shutil.copyfileobj(file.file, out)

    try:
        blob_name = f"{uuid.uuid4()}_{file.filename}"
        blob_client = storage_client.get_blob_client(container=SCAN_CONTAINER_NAME, blob=blob_name)
        
        with open(temp_filename, "rb") as data:
            blob_client.upload_blob(data, overwrite=True)
        
        original_url = blob_client.url

        report = analyze_medical_scan(temp_filename, symptoms)
        
        final_image_url = original_url
        
        if "annotated_path" in report and report["annotated_path"] != temp_filename:
            heatmap_path = report["annotated_path"]
            heatmap_blob_name = f"heatmap_{blob_name}"
            heatmap_client = storage_client.get_blob_client(container=SCAN_CONTAINER_NAME, blob=heatmap_blob_name)
            
            with open(heatmap_path, "rb") as heatmap_data:
                heatmap_client.upload_blob(heatmap_data, overwrite=True)
            
            final_image_url = heatmap_client.url
            
            if os.path.exists(heatmap_path):
                os.remove(heatmap_path)

        report["file_url"] = final_image_url
        report["original_file_url"] = original_url
        report["file_name"] = file.filename

        save_scan_record(user_id, report)
        print(f"Scan saved for user: {user_id}")
        
        return report

    except Exception as e:
        print(f"Server Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if os.path.exists(temp_filename):
            os.remove(temp_filename)

@app.delete("/history/{user_id}/{scan_id}")
async def delete_history(user_id: str, scan_id: str):
    ok = delete_scan_record(user_id, scan_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Item not found or delete failed")
    return {"message": "Scan deleted successfully"}