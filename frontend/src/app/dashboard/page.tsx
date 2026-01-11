'use client';

import React,{useState,useCallback,useEffect} from 'react';
import {motion,AnimatePresence} from 'framer-motion';
import {
  Upload,FileImage,Activity,Search,Bell,ChevronRight,
  User,MapPin,FileText,AlertCircle,CheckCircle2,X,Download,Printer,
  File as FileIcon,Trash2,Eye,LogOut,ScanEye
} from 'lucide-react';
import {useDropzone} from 'react-dropzone';
import Link from 'next/link';
import {useRouter} from 'next/navigation';

interface UploadedFile{
  id:string;
  file:File;
  preview:string;
  type:'image'|'pdf';
  status:'pending'|'analyzed';
}

export default function Dashboard(){
  const [uploads,setUploads]=useState<UploadedFile[]>([]);
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const [symptoms,setSymptoms]=useState('');
  const [isAnalyzing,setIsAnalyzing]=useState(false);
  const [analysisResults,setAnalysisResults]=useState<Record<string,any>>({});
  const [showReport,setShowReport]=useState(false);

  const [userProfile,setUserProfile]=useState({
    name:'Guest User',
    initials:'GU',
    org:'Drishti-X',
    id:''
  });

  useEffect(()=>{
    const storedUser=localStorage.getItem('user');
    if(storedUser){
      try{
        const parsed=JSON.parse(storedUser);
        if(parsed.user){
          const name=parsed.user.fullName||'User';
          const initials=name.split(' ').map((n:string)=>n[0]).join('').substring(0,2).toUpperCase();
          setUserProfile({
            name:name,
            initials:initials,
            org:parsed.user.organization||'Drishti-X',
            id:parsed.user.id||''
          });
        }
      }catch(e){
        console.error("Failed to load user profile");
      }
    }
  },[]);

  const activeFile=uploads.find(u=>u.id===selectedId);
  const activeResult=selectedId?analysisResults[selectedId]:null;

  const onDrop=useCallback((acceptedFiles:File[])=>{
    const newUploads:UploadedFile[]=acceptedFiles.map(file=>({
      id:Math.random().toString(36).substr(2,9),
      file,
      preview:URL.createObjectURL(file),
      type:file.type.includes('pdf')?'pdf':'image',
      status:'pending' as const
    }));

    setUploads((prev:UploadedFile[])=>{
      const updatedList=[...prev,...newUploads];
      if(newUploads.length>0&&prev.length===0){
        setSelectedId(newUploads[0].id);
      }
      return updatedList;
    });
  },[]);

  const {getRootProps,getInputProps,isDragActive}=useDropzone({
    onDrop,
    accept:{
      'image/*':['.jpeg','.png','.jpg','.dicom'],
      'application/pdf':['.pdf']
    },
    multiple:true
  });

  const handleAnalyze=async()=>{
    if(!selectedId||isAnalyzing||!activeFile)return;
    setIsAnalyzing(true);

    try{
      const formData=new FormData();
      formData.append('file',activeFile.file);
      formData.append('symptoms',symptoms||'General Checkup');
      formData.append('user_id',userProfile.id||'guest');

      const response=await fetch('http://localhost:8000/analyze',{
        method:'POST',
        body:formData
      });

      if(!response.ok)throw new Error("Analysis Failed");

      const result=await response.json();

      setUploads(prev=>prev.map(u=>u.id===selectedId?{...u,status:'analyzed'}:u));

      setAnalysisResults(prev=>({
        ...prev,
        [selectedId]:{
          condition:result.condition,
          confidence:result.confidence,
          severity:result.severity,
          notes:result.notes,
          recommendation:result.recommendation,
          coordinates:result.coordinates||[100,100],
          visual_finding:result.visual_finding,
          specialist:result.specialist||"Hospital",
          radiology_report:result.radiology_report
        }
      }));
    }catch(error){
      alert("AI Analysis Error. Is the backend running?");
      console.error(error);
    }finally{
      setIsAnalyzing(false);
    }
  };

  const removeFile=(e:React.MouseEvent,id:string)=>{
    e.stopPropagation();
    setUploads(prev=>prev.filter(u=>u.id!==id));
    if(selectedId===id){
      setSelectedId(null);
      setAnalysisResults(prev=>{
        const newResults={...prev};
        delete newResults[id];
        return newResults;
      });
    }
  };

  const handlePrint=()=>window.print();

  if(showReport&&activeResult&&activeFile){
    return(
      <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto bg-slate-900/80 backdrop-blur-md p-4 print:p-0 print:m-0 print:bg-white print:overflow-visible print:static print:block">
        <div id="printable-report" className="relative w-full max-w-[210mm] bg-white shadow-2xl mx-auto my-8 rounded-sm text-black print:shadow-none print:w-full print:max-w-none print:m-0 print:p-0 print:rounded-none">
          <button onClick={()=>setShowReport(false)} className="absolute -top-12 right-0 md:-right-12 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors print:hidden">
            <X className="w-8 h-8"/>
          </button>

          <div className="p-12 print:p-8 min-h-[297mm] h-auto flex flex-col justify-between">
            <div className="flex-1">
              <header className="border-b-4 border-slate-900 pb-6 mb-8 flex justify-between items-end">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-12 w-12 bg-slate-900 text-white flex items-center justify-center rounded-lg print:bg-black print:text-white">
                      <Activity className="w-8 h-8"/>
                    </div>
                    <div>
                      <h1 className="text-3xl font-serif font-bold text-slate-900 tracking-tight">Drishti-X</h1>
                      <p className="text-xs font-bold tracking-widest text-slate-500 uppercase">Advanced AI Diagnostics</p>
                    </div>
                  </div>
                  <div className="text-sm text-slate-600 space-y-1 font-medium">
                    <p>123 Innovation Drive, Tech Park, CA 94025</p>
                    <p>Ph: (555) 123-4567 • Fax: (555) 987-6543</p>
                    <p>Ref: {activeFile.id.toUpperCase()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <h2 className="text-4xl font-black text-slate-200 uppercase tracking-tighter leading-none mb-2 print:text-slate-400">Radiology<br/>Report</h2>
                  <div className="inline-block bg-slate-100 px-4 py-2 rounded border border-slate-200 print:border-black print:bg-white">
                    <p className="text-xs font-bold text-slate-400 uppercase">Date of Service</p>
                    <p className="text-lg font-bold text-slate-900">{new Date().toLocaleDateString()}</p>
                  </div>
                </div>
              </header>

              <section className="grid grid-cols-2 gap-8 mb-8 border border-slate-200 rounded-lg p-6 bg-slate-50/50 print:bg-white print:border-black">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase mb-2">Patient Details</h3>
                  <p className="font-serif text-lg text-slate-900 font-bold">{userProfile.name}</p>
                  <p className="text-sm text-slate-600">ID: {userProfile.initials}-{Math.floor(Math.random()*10000)}</p>
                  <p className="text-sm text-slate-600">Organization: {userProfile.org}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase mb-2">Examination Details</h3>
                  <p className="font-bold text-slate-900">Modality: {activeFile.type==='image'?'Digital Radiography (DR)':'Document Review'}</p>
                  <p className="text-sm text-slate-600">Clinical Indication: {symptoms||"Routine Checkup"}</p>
                  <p className="text-sm text-slate-600">AI Specialist: {activeResult.specialist}</p>
                </div>
              </section>

              <section className="mb-8 break-inside-avoid">
                <h3 className="text-sm font-bold text-slate-900 uppercase border-b border-slate-300 pb-2 mb-4 flex items-center gap-2">
                  <Eye className="w-4 h-4"/> Visual Analysis
                </h3>

                <div className="flex gap-4 h-64 print:h-56">
                  {activeFile.type==='image'&&(
                    <div className="flex-1 border border-slate-200 bg-black rounded overflow-hidden flex items-center justify-center print:border-black">
                      <img src={activeFile.preview} className="h-full object-contain" alt="Original"/>
                    </div>
                  )}
                  {activeResult.visual_finding&&(
                    <div className="flex-1 border-2 border-slate-900 rounded overflow-hidden flex items-center justify-center relative bg-slate-100 print:border-black">
                      <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm z-10 print:text-black print:border print:border-black print:bg-white">AI FINDING</div>
                      <img src={activeResult.visual_finding} className="h-full object-contain" alt="AI Analysis"/>
                    </div>
                  )}
                </div>
              </section>

              <section className="mb-8">
                <h3 className="text-sm font-bold text-slate-900 uppercase border-b border-slate-300 pb-2 mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4"/> Diagnostic Findings
                </h3>

                <div className="flex items-center gap-4 p-4 border-l-4 border-red-600 bg-red-50/30 mb-6 break-inside-avoid print:bg-white print:border print:border-l-4 print:border-black">
                  <div className="flex-1">
                    <p className="text-xs font-bold text-red-600 uppercase mb-1 print:text-black">Primary Detection</p>
                    <p className="text-2xl font-serif font-bold text-slate-900">{activeResult.condition}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">AI Confidence</p>
                    <p className="text-2xl font-bold text-slate-900">{activeResult.confidence}</p>
                  </div>
                </div>

                <div className="prose prose-sm max-w-none font-serif text-slate-900 leading-relaxed whitespace-pre-wrap text-justify print:text-black">
                  {activeResult.radiology_report||activeResult.notes}
                </div>
              </section>

              <section className="mb-12 bg-slate-50 p-6 rounded-lg border border-slate-200 break-inside-avoid print:bg-white print:border-black print:border-dashed">
                <h3 className="text-sm font-bold text-slate-900 uppercase mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 print:text-black"/> Recommended Action Plan
                </h3>
                <p className="text-slate-700 font-medium print:text-black">{activeResult.recommendation}</p>
              </section>
            </div>

            <footer className="mt-8 border-t border-slate-200 pt-8 flex justify-between items-end break-inside-avoid">
              <div>
                <p className="font-serif italic text-slate-500 text-sm">Electronically signed by,</p>
                <p className="font-bold text-slate-900 text-lg mt-2">Dr. Drishti-X AI</p>
                <p className="text-xs text-slate-400 uppercase">Board Certified Radiologist AI (Beta)</p>
              </div>
              <div className="text-right text-[10px] text-slate-400 max-w-xs">
                <p>This report was generated by an Artificial Intelligence system. It is intended for assistance only and must be verified by a human medical professional.</p>
                <p className="mt-1">Generated: {new Date().toLocaleString()}</p>
              </div>
            </footer>
          </div>

          <div className="sticky bottom-8 left-0 right-0 flex justify-center gap-4 print:hidden pointer-events-none pb-8 pt-4">
            <button onClick={handlePrint} className="pointer-events-auto bg-slate-900 text-white px-8 py-3 rounded-full font-bold shadow-2xl hover:bg-black transition-all flex items-center gap-2 transform hover:-translate-y-1">
              <Printer className="w-4 h-4"/> Print Medical Report
            </button>
          </div>
        </div>

        <style jsx global>{`
          @media print{
            body *{visibility:hidden;}
            #printable-report,#printable-report *{visibility:visible;}
            #printable-report{
              position:absolute;
              left:0;
              top:0;
              width:100%;
              margin:0!important;
              padding:0!important;
              background:white!important;
              color:black!important;
            }
            html,body{
              height:auto!important;
              overflow:visible!important;
              background:white!important;
            }
          }
        `}</style>
      </div>
    );
  }

  const router=useRouter();

  const handleLogout=()=>{
    localStorage.removeItem('user');
    router.push('/login');
  };

  return(
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex">
      <aside className="w-64 bg-white border-r border-slate-200 hidden lg:flex flex-col sticky top-0 h-screen">
        <div className="p-6 border-b border-slate-100">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md shadow-blue-600/20">D</div>
            <span className="font-bold text-xl text-slate-800">Drishti-X</span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-xl font-medium transition-colors">
            <Activity className="w-5 h-5"/> Diagnostics
          </button>
          <Link href="/reports">
            <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-xl font-medium transition-colors">
              <FileText className="w-5 h-5"/> My History
            </button>
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-900 rounded-xl p-4 text-white flex items-center justify-between group">
            <div className="overflow-hidden">
              <p className="text-xs text-slate-400 mb-1">Logged in as</p>
              <p className="font-medium text-sm truncate w-24">{userProfile.name}</p>
              <p className="text-[10px] text-slate-400 mt-1 truncate w-24">{userProfile.org}</p>
            </div>

            <button onClick={handleLogout} className="p-2 bg-slate-800 hover:bg-red-600 hover:text-white rounded-lg transition-colors text-slate-400" title="Log Out">
              <LogOut className="w-4 h-4"/>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">
          <h1 className="text-lg font-semibold text-slate-700">Multi-Scan Analysis Session</h1>
          <div className="flex items-center gap-4">
            <div className="h-9 w-9 bg-blue-100 rounded-full flex items-center justify-center border border-blue-200 text-blue-700 font-bold">
              {userProfile.initials}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-blue-500"/> Upload Scans
                </h2>

                <div {...getRootProps()} className={`border-2 border-dashed rounded-xl h-32 flex flex-col items-center justify-center cursor-pointer transition-all ${isDragActive?'border-blue-500 bg-blue-50':'border-slate-300 hover:border-blue-400 hover:bg-slate-50'}`}>
                  <input {...getInputProps()}/>
                  <div className="flex flex-col items-center text-slate-400">
                    <p className="text-sm font-medium text-slate-600">Drag & drop multiple files</p>
                    <p className="text-xs">Supports Images (DICOM/JPG) & PDF</p>
                  </div>
                </div>

                {uploads.length>0&&(
                  <div className="mt-6">
                    <p className="text-xs font-semibold text-slate-400 uppercase mb-3">Patient Files ({uploads.length})</p>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                      {uploads.map((u)=>(
                        <motion.div key={u.id} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} onClick={()=>setSelectedId(u.id)} className={`p-3 rounded-xl border cursor-pointer flex items-center gap-3 transition-all ${selectedId===u.id?'bg-blue-50 border-blue-500 shadow-sm ring-1 ring-blue-200':'bg-white border-slate-200 hover:bg-slate-50'}`}>
                          <div className="h-12 w-12 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                            {u.type==='image'?<img src={u.preview} className="h-full w-full object-cover" alt="Thumb"/>:<FileIcon className="w-6 h-6 text-slate-400"/>}
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-700 truncate">{u.file.name}</p>
                            <p className="text-xs text-slate-400">{u.status==='analyzed'?'Analysis Complete':'Pending Analysis'}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            {u.status==='analyzed'&&<CheckCircle2 className="w-4 h-4 text-emerald-500"/>}
                            <button onClick={(e)=>removeFile(e,u.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                              <Trash2 className="w-4 h-4"/>
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-500"/> Patient Context
                </h2>

                <div className="space-y-4">
                  <textarea value={symptoms} onChange={(e)=>setSymptoms(e.target.value)} placeholder="Enter overall patient symptoms and history..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm h-24 resize-none focus:outline-none focus:border-blue-500"/>

                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={handleAnalyze} disabled={!selectedId||isAnalyzing} className={`py-3 rounded-xl font-bold text-white shadow-lg transition-all ${!selectedId?'bg-slate-300 cursor-not-allowed':isAnalyzing?'bg-blue-400':'bg-blue-600 hover:bg-blue-700'}`}>
                      {isAnalyzing?'Processing...':'Analyze Selection'}
                    </button>

                    <button onClick={()=>setShowReport(true)} disabled={!activeResult} className={`py-3 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${!activeResult?'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none':'bg-emerald-500 hover:bg-emerald-600'}`}>
                      <Printer className="w-4 h-4"/> View Report
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <AnimatePresence mode="wait">
                {!activeFile?(
                  <motion.div initial={{opacity:0}} animate={{opacity:1}} className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white rounded-3xl border border-dashed border-slate-300 text-slate-400">
                    <Activity className="w-16 h-16 mb-4 opacity-20"/>
                    <p className="text-lg font-medium">Select a file to view</p>
                    <p className="text-sm">Upload files and click on them to analyze.</p>
                  </motion.div>
                ):(
                  <motion.div key={activeFile.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} className="space-y-6">
                    <div className="bg-slate-900 rounded-2xl overflow-hidden h-[400px] relative border border-slate-800 flex items-center justify-center">
                      {activeFile.type==='image'?(
                        <>
                          <img src={activeFile.preview} className="h-full object-contain opacity-90" alt="Preview"/>
                          {isAnalyzing&&(
                            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
                              <div className="flex flex-col items-center text-blue-400 animate-pulse">
                                <Activity className="w-12 h-12 mb-2"/>
                                <span className="font-mono tracking-widest">SCANNING...</span>
                              </div>
                            </div>
                          )}
                        </>
                      ):(
                        <div className="flex flex-col items-center text-white">
                          <FileText className="w-20 h-20 mb-4 text-slate-400"/>
                          <p className="text-xl font-medium">PDF Document Preview</p>
                          <p className="text-sm text-slate-500">{activeFile.file.name}</p>
                        </div>
                      )}
                    </div>

                    {activeResult?(
                      <div className="bg-white rounded-2xl shadow-lg border border-blue-100 overflow-hidden">
                        <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5"/>
                            <span className="font-bold">Analysis Complete</span>
                          </div>
                          <span className="text-sm bg-white/20 px-2 py-0.5 rounded-full">{activeResult.confidence} Confidence</span>
                        </div>

                        <div className="p-6">
                          <h3 className="text-2xl font-bold text-slate-800 mb-2">{activeResult.condition}</h3>
                          <p className="text-slate-600 mb-4">{activeResult.notes}</p>

                          {activeResult.visual_finding&&(
                            <div className="mb-6 border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                              <div className="bg-white px-4 py-3 border-b border-slate-200 flex items-center gap-2">
                                <ScanEye className="w-4 h-4 text-blue-500"/>
                                <span className="text-xs font-bold text-slate-500 uppercase">AI Visual Analysis</span>
                              </div>
                              <div className="p-2 flex justify-center bg-slate-100/50">
                                <img src={activeResult.visual_finding} alt="AI Annotated Output" className="max-h-[300px] w-auto rounded shadow-sm border border-slate-200"/>
                              </div>
                            </div>
                          )}

                          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Recommendation</p>
                            <p className="text-slate-800 font-medium">{activeResult.recommendation}</p>
                          </div>
                        </div>
                      </div>
                    ):(
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-slate-400">
                        <p>Click "Analyze Selection" to process this file.</p>
                      </div>
                    )}

                    {activeResult&&(
                      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <h3 className="font-bold text-slate-800 mb-4 flex gap-2 items-center">
                          <MapPin className="text-red-500 w-5 h-5"/>
                          Nearby {activeResult.specialist||"Medical"} Services
                        </h3>

                        <div className="aspect-video bg-slate-100 rounded-xl relative overflow-hidden">
                          <iframe
                            src={`https://maps.google.com/maps?q=${encodeURIComponent((activeResult.specialist||"multispeciality hospital")+" near me")}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                            width="100%"
                            height="100%"
                            style={{border:0}}
                            loading="lazy"
                            title="Nearby Specialists"
                          ></iframe>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
