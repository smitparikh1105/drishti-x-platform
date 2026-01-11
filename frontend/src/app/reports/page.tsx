'use client';

import React,{useEffect,useState} from 'react';
import Link from 'next/link';
import {
  Activity,FileText,Download,Share2,Eye,Clock,
  AlertTriangle,CheckCircle,File as FileIcon,LogOut,X,Printer,ScanEye,Trash2
} from 'lucide-react';
import {useRouter} from 'next/navigation';

interface ScanRecord{
  id:string;
  date:string;
  file_name:string;
  condition:string;
  severity:string;
  status:string;
  specialist:string;
  file_url:string;
  visual_finding?:string;
  radiology_report?:string;
}

export default function HistoryPage(){
  const [history,setHistory]=useState<ScanRecord[]>([]);
  const [loading,setLoading]=useState(true);
  const [userProfile,setUserProfile]=useState({name:'Guest',initials:'GU',id:'guest_123'});
  const [selectedRecord,setSelectedRecord]=useState<ScanRecord|null>(null);
  const [showModal,setShowModal]=useState(false);

  const router=useRouter();

  useEffect(()=>{
    const storedUser=localStorage.getItem('user');
    if(storedUser){
      const parsed=JSON.parse(storedUser);
      const name=parsed.user.fullName||'User';
      const initials=name.split(' ').map((n:string)=>n[0]).join('').substring(0,2).toUpperCase();
      const uid=parsed.user.id||'demo_user_1';

      setUserProfile({
        name:name,
        initials:initials,
        id:uid
      });

      fetchHistory(uid);
    }else{
      setLoading(false);
    }
  },[]);

  const fetchHistory=async(userId:string)=>{
    try{
      const res=await fetch(`http://localhost:8000/history/${userId}`);
      if(res.ok){
        const data=await res.json();
        setHistory(data.records);
      }
    }catch(error){
      console.error("Failed to fetch history",error);
    }finally{
      setLoading(false);
    }
  };

  const handleDelete=async(scanId:string)=>{
    if(!confirm("Are you sure you want to delete this report? This action cannot be undone."))return;

    try{
      const res=await fetch(`http://localhost:8000/history/${userProfile.id}/${scanId}`,{
        method:'DELETE'
      });

      if(res.ok){
        setHistory(prev=>prev.filter(item=>item.id!==scanId));
      }else{
        alert("Failed to delete report.");
      }
    }catch(error){
      console.error("Error deleting:",error);
      alert("Server error while deleting.");
    }
  };

  const handleLogout=()=>{
    localStorage.removeItem('user');
    router.push('/login');
  };

  const handleView=(record:ScanRecord)=>{
    setSelectedRecord(record);
    setShowModal(true);
  };

  const handlePrint=()=>{
    window.print();
  };

  const handleShare=async(record:ScanRecord)=>{
    if(navigator.share){
      try{
        await navigator.share({
          title:`Medical Report: ${record.condition}`,
          text:`Drishti-X Report for ${record.condition} analyzed on ${new Date(record.date).toLocaleDateString()}. Severity: ${record.severity}`,
          url:window.location.href
        });
      }catch(error){
        console.log('Error sharing',error);
      }
    }else{
      alert("Sharing is not supported on this browser.");
    }
  };

  const criticalCount=history.filter(h=>h.severity==='Critical'||h.severity==='High').length;

  return(
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex">
      <aside className="w-64 bg-white border-r border-slate-200 hidden lg:flex flex-col sticky top-0 h-screen print:hidden">
        <div className="p-6 border-b border-slate-100">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md shadow-blue-600/20">D</div>
            <span className="font-bold text-xl text-slate-800">Drishti-X</span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link href="/">
            <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-xl font-medium transition-colors">
              <Activity className="w-5 h-5"/> Diagnostics
            </button>
          </Link>
          <button className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-xl font-medium transition-colors">
            <FileText className="w-5 h-5"/> My History
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-900 rounded-xl p-4 text-white flex items-center justify-between group">
            <div className="overflow-hidden">
              <p className="text-xs text-slate-400 mb-1">Logged in as</p>
              <p className="font-medium text-sm truncate w-24">{userProfile.name}</p>
            </div>
            <button onClick={handleLogout} className="p-2 bg-slate-800 hover:bg-red-600 rounded-lg transition-colors">
              <LogOut className="w-4 h-4"/>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden print:h-auto print:overflow-visible">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 print:hidden">
          <h1 className="text-lg font-semibold text-slate-700">My Medical Records</h1>
          <div className="h-9 w-9 bg-blue-100 rounded-full flex items-center justify-center border border-blue-200 text-blue-700 font-bold">
            {userProfile.initials}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 print:p-0 print:overflow-visible">
          <div className="max-w-5xl mx-auto space-y-8 print:hidden">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-start mb-4">
                  <p className="text-sm font-medium text-slate-500">Total Scans</p>
                  <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><FileText className="w-5 h-5"/></div>
                </div>
                <p className="text-3xl font-bold text-slate-900">{history.length}</p>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-start mb-4">
                  <p className="text-sm font-medium text-slate-500">Critical Issues</p>
                  <div className="p-2 bg-red-50 rounded-lg text-red-600"><AlertTriangle className="w-5 h-5"/></div>
                </div>
                <p className="text-3xl font-bold text-red-600">{criticalCount}</p>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-start mb-4">
                  <p className="text-sm font-medium text-slate-500">Last Checkup</p>
                  <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600"><Clock className="w-5 h-5"/></div>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {history.length>0?new Date(history[0].date).toLocaleDateString():'N/A'}
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-4">Recent Activity</h2>

              {loading?(
                <div className="text-center py-10 text-slate-400">Loading records...</div>
              ):history.length===0?(
                <div className="bg-white p-10 rounded-2xl text-center border border-dashed border-slate-300">
                  <FileIcon className="w-12 h-12 text-slate-300 mx-auto mb-3"/>
                  <p className="text-slate-500">No medical records found.</p>
                  <Link href="/">
                    <button className="mt-4 text-blue-600 font-medium hover:underline">Start a new analysis</button>
                  </Link>
                </div>
              ):(
                <div className="space-y-4">
                  {history.map(record=>(
                    <div key={record.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow flex flex-col md:flex-row items-center gap-6">
                      <div className={`h-14 w-14 rounded-xl flex items-center justify-center flex-shrink-0 ${record.severity==='Critical'?'bg-red-50 text-red-600':'bg-emerald-50 text-emerald-600'}`}>
                        <FileText className="w-7 h-7"/>
                      </div>

                      <div className="flex-1 w-full text-center md:text-left">
                        <div className="flex flex-col md:flex-row md:items-center gap-2 mb-1">
                          <h3 className="font-bold text-slate-900 text-lg">{record.condition}</h3>
                          <span className="hidden md:inline text-slate-300">•</span>
                          <span className="text-xs font-medium text-slate-500">{new Date(record.date).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-slate-500 mb-2">Original File: {record.file_name}</p>

                        <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                            <CheckCircle className="w-3 h-3"/> Analyzed
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                            {record.specialist}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button onClick={()=>handleView(record)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors" title="View Details">
                          <Eye className="w-5 h-5"/>
                        </button>

                        <button onClick={()=>handleShare(record)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors" title="Share">
                          <Share2 className="w-5 h-5"/>
                        </button>

                        <button onClick={()=>handleDelete(record.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors" title="Delete Report">
                          <Trash2 className="w-5 h-5"/>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {showModal&&selectedRecord&&(
            <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto bg-slate-900/80 backdrop-blur-md p-4 print:p-0 print:m-0 print:bg-white print:overflow-visible print:static print:block">
              <div id="printable-report" className="relative w-full max-w-[210mm] bg-white shadow-2xl mx-auto my-8 rounded-sm text-black print:shadow-none print:w-full print:max-w-none print:m-0 print:p-0 print:rounded-none">
                <button onClick={()=>setShowModal(false)} className="absolute -top-12 right-0 md:-right-12 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors print:hidden">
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
                          <p>Ref: {selectedRecord.id.substring(0,8).toUpperCase()}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <h2 className="text-4xl font-black text-slate-200 uppercase tracking-tighter leading-none mb-2 print:text-slate-400">Radiology<br/>Report</h2>
                        <div className="inline-block bg-slate-100 px-4 py-2 rounded border border-slate-200 print:border-black print:bg-white">
                          <p className="text-xs font-bold text-slate-400 uppercase">Date of Service</p>
                          <p className="text-lg font-bold text-slate-900">{new Date(selectedRecord.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </header>

                    <section className="grid grid-cols-2 gap-8 mb-8 border border-slate-200 rounded-lg p-6 bg-slate-50/50 print:bg-white print:border-black">
                      <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase mb-2">Patient Details</h3>
                        <p className="font-serif text-lg text-slate-900 font-bold">{userProfile.name}</p>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase mb-2">Examination Details</h3>
                        <p className="font-bold text-slate-900">Condition: {selectedRecord.condition}</p>
                        <p className="text-sm text-slate-600">Specialist: {selectedRecord.specialist}</p>
                      </div>
                    </section>

                    {selectedRecord.visual_finding&&(
                      <section className="mb-8 break-inside-avoid">
                        <h3 className="text-sm font-bold text-slate-900 uppercase border-b border-slate-300 pb-2 mb-4 flex items-center gap-2">
                          <Eye className="w-4 h-4"/> Visual Analysis
                        </h3>
                        <div className="flex gap-4 h-64 print:h-56">
                          <div className="flex-1 border-2 border-slate-900 rounded overflow-hidden flex items-center justify-center relative bg-slate-100 print:border-black">
                            <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm z-10 print:text-black print:border print:border-black print:bg-white">AI FINDING</div>
                            <img src={selectedRecord.visual_finding} className="h-full object-contain" alt="AI Analysis"/>
                          </div>
                        </div>
                      </section>
                    )}

                    <section className="mb-8">
                      <h3 className="text-sm font-bold text-slate-900 uppercase border-b border-slate-300 pb-2 mb-4 flex items-center gap-2">
                        <FileText className="w-4 h-4"/> Diagnostic Findings
                      </h3>
                      <div className="prose prose-sm max-w-none font-serif text-slate-900 leading-relaxed whitespace-pre-wrap text-justify print:text-black">
                        {selectedRecord.radiology_report||"No detailed report available."}
                      </div>
                    </section>
                  </div>

                  <footer className="mt-8 border-t border-slate-200 pt-8 flex justify-between items-end break-inside-avoid">
                    <div>
                      <p className="font-serif italic text-slate-500 text-sm">Electronically signed by,</p>
                      <p className="font-bold text-slate-900 text-lg mt-2">Dr. Drishti-X AI</p>
                    </div>
                    <div className="text-right text-[10px] text-slate-400 max-w-xs">
                      <p>Generated: {new Date().toLocaleString()}</p>
                    </div>
                  </footer>
                </div>

                <div className="sticky bottom-8 left-0 right-0 flex justify-center gap-4 print:hidden pointer-events-none pb-8 pt-4">
                  <button onClick={handlePrint} className="pointer-events-auto bg-slate-900 text-white px-8 py-3 rounded-full font-bold shadow-2xl hover:bg-black transition-all flex items-center gap-2">
                    <Printer className="w-4 h-4"/> Print Medical Report
                  </button>
                </div>
              </div>

              <style jsx global>{`
                @media print{
                  body *{visibility:hidden;}
                  #printable-report,#printable-report *{visibility:visible;}
                  #printable-report{
                    position:absolute;left:0;top:0;width:100%;margin:0!important;padding:0!important;
                    background:white!important;color:black!important;
                  }
                  html,body{height:auto!important;overflow:visible!important;background:white!important;}
                }
              `}</style>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
