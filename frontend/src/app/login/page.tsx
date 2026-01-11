'use client';

import React,{useState} from 'react';
import Link from 'next/link';
import {motion} from 'framer-motion';
import {Mail,Lock,Activity,ShieldCheck,Globe,CheckCircle2} from 'lucide-react';
import {useRouter} from 'next/navigation';

export default function LoginPage(){
  const router=useRouter();
  const [isLoading,setIsLoading]=useState(false);
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');

  const handleLogin=async(e:React.FormEvent)=>{
    e.preventDefault();
    setIsLoading(true);

    try{
      const response=await fetch('http://localhost:8000/login',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email,password})
      });

      const data=await response.json();

      if(response.ok){
        localStorage.setItem('user',JSON.stringify(data));
        router.push('/dashboard');
      }else{
        alert("Login Failed: "+(data.detail||"Invalid Credentials"));
      }
    }catch(error){
      alert("Server error. Is the backend running?");
    }finally{
      setIsLoading(false);
    }
  };

  return(
    <div className="min-h-screen w-full flex bg-white font-sans overflow-hidden">
      <motion.div initial={{x:-50,opacity:0}} animate={{x:0,opacity:1}} transition={{duration:0.8}} className="hidden lg:flex w-5/12 bg-gradient-to-br from-blue-600 to-blue-800 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        <div className="relative z-10">
          <Link href="/">
            <div className="flex items-center gap-3 mb-2 cursor-pointer">
              <div className="h-10 w-10 bg-white rounded-lg flex items-center justify-center text-blue-700 font-bold text-xl shadow-lg">D</div>
              <span className="text-2xl font-bold">Drishti-X</span>
            </div>
          </Link>
          <p className="text-blue-100 pl-1">AI-Powered Radiology Assistant</p>
        </div>

        <div className="relative z-10">
          <h2 className="text-4xl font-bold mb-6 leading-tight">
            Welcome Back,<br/>Doctor.
          </h2>
          <p className="text-blue-100 text-lg mb-8 max-w-sm">
            Log in to access your dashboard, review patient scans, and manage diagnostic reports.
          </p>
        </div>

        <div className="relative z-10 mt-8">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 flex items-center gap-4">
            <div className="h-12 w-12 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg">
              <Activity className="text-white w-6 h-6"/>
            </div>
            <div>
              <p className="font-semibold text-sm">System Online</p>
              <p className="text-xs text-blue-200">Server Latency: 24ms</p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="w-full lg:w-7/12 flex items-center justify-center p-8 bg-slate-50">
        <motion.div initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:0.6,delay:0.2}} className="w-full max-w-md bg-white p-10 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-slate-900">Sign In</h1>
            <p className="text-slate-500 text-sm mt-2">Access your secure medical portal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors"/>
                <input type="email" placeholder="abc@gmail.com" onChange={(e)=>setEmail(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all" required/>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-sm font-semibold text-slate-700">Password</label>
                <a href="#" className="text-xs text-blue-600 hover:underline font-medium">Forgot Password?</a>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors"/>
                <input type="password" placeholder="••••••••" onChange={(e)=>setPassword(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all" required/>
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all transform active:scale-[0.98] mt-2 flex items-center justify-center gap-2">
              {isLoading?(
                <span className="flex items-center gap-2">
                  <Activity className="animate-spin w-5 h-5"/> Verifying...
                </span>
              ):"Sign In to Dashboard"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-8">
            Don't have an account? <Link href="/signup" className="text-blue-600 font-bold hover:underline">Create Account</Link>
          </p>

          <div className="mt-8 pt-6 border-t border-slate-100 flex justify-center gap-6 text-[10px] text-slate-400 uppercase font-medium tracking-wide">
            <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3"/> SSL Secured</span>
            <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> HIPAA Compliant</span>
            <span className="flex items-center gap-1"><Globe className="w-3 h-3"/> ISO Certified</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
