'use client';

import React,{useState} from 'react';
import Link from 'next/link';
import {motion} from 'framer-motion';
import {Mail,Lock,User,Building,ArrowRight,CheckCircle2,ShieldCheck,Globe,Activity} from 'lucide-react';
import {useRouter} from 'next/navigation';

export default function SignupPage(){
  const router=useRouter();
  const [isLoading,setIsLoading]=useState(false);

  const [formData,setFormData]=useState({
    fullName:'',
    email:'',
    password:'',
    organization:''
  });

  const handleChange=(e:React.ChangeEvent<HTMLInputElement>)=>{
    setFormData({...formData,[e.target.name]:e.target.value});
  };

  const handleSignup=async(e:React.FormEvent)=>{
    e.preventDefault();
    setIsLoading(true);

    try{
      const response=await fetch('http://localhost:8000/signup',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(formData)
      });

      const data=await response.json();

      if(response.ok){
        alert("Account Created Successfully!");
        router.push('/login');
      }else{
        alert("Signup Failed: "+(data.detail||"Unknown Error"));
      }
    }catch(error){
      alert("Cannot connect to server. Is the backend running?");
      console.error(error);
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
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 bg-white rounded-lg flex items-center justify-center text-blue-700 font-bold text-xl shadow-lg">D</div>
            <span className="text-2xl font-bold">Drishti-X</span>
          </div>
          <p className="text-blue-100 pl-1">Advanced Medical Diagnostics</p>
        </div>

        <div className="relative z-10">
          <h2 className="text-4xl font-bold mb-6 leading-tight">
            Welcome Back to<br/>Advanced Medical Diagnostics
          </h2>
          <p className="text-blue-100 text-lg mb-8 max-w-sm">
            Access your AI-powered diagnostic platform and continue providing life-saving early disease detection.
          </p>

          <div className="flex gap-8 border-t border-white/20 pt-8">
            <div>
              <p className="text-3xl font-bold">10K+</p>
              <p className="text-sm text-blue-200">Active Users</p>
            </div>
            <div>
              <p className="text-3xl font-bold">1M+</p>
              <p className="text-sm text-blue-200">Scans Analyzed</p>
            </div>
            <div>
              <p className="text-3xl font-bold">50+</p>
              <p className="text-sm text-blue-200">Countries</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 flex items-center gap-4">
            <div className="h-12 w-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <Activity className="text-white w-6 h-6"/>
            </div>
            <div>
              <p className="font-semibold text-sm">System Operational</p>
              <p className="text-xs text-blue-200">Latest model update: v2.4 (98% Accuracy)</p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="w-full lg:w-7/12 flex items-center justify-center p-8 bg-slate-50">
        <motion.div initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:0.6,delay:0.2}} className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
            <p className="text-slate-500 text-sm mt-2">Sign up to start using Drishti-X diagnostics</p>
          </div>

          <button className="w-full flex items-center justify-center gap-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-3 rounded-xl transition-all mb-6">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign up with Google
          </button>

          <div className="relative flex items-center justify-center mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <span className="relative bg-white px-4 text-xs text-slate-400 uppercase">Or continue with email</span>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-slate-400"/>
                <input type="text" name="fullName" onChange={handleChange} placeholder="Joe" className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" required/>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-400"/>
                <input type="email" name="email" onChange={handleChange} placeholder="abc@gmail.com" className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" required/>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-400"/>
                <input type="password" name="password" onChange={handleChange} placeholder="••••••••" className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" required/>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Organization / Clinic</label>
              <div className="relative">
                <Building className="absolute left-3 top-3 h-5 w-5 text-slate-400"/>
                <input type="text" name="organization" onChange={handleChange} placeholder="City Hospital" className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" required/>
              </div>
            </div>

            <div className="flex items-start gap-3 mt-4">
              <input type="checkbox" className="mt-1 w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500" required/>
              <p className="text-xs text-slate-500">
                I agree to the <a href="#" className="text-blue-600 hover:underline">Terms of Service</a> and <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a>.
              </p>
            </div>

            <button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/20 transition-all transform active:scale-[0.98] mt-4 flex items-center justify-center gap-2">
              {isLoading?"Creating Account...":"Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-8">
            Already have an account? <Link href="/login" className="text-blue-600 font-bold hover:underline">Sign in</Link>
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
