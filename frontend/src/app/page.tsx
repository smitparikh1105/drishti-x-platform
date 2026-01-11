'use client';


import Link from 'next/link';
import {motion} from 'framer-motion';
import {ArrowRight,Activity,CheckCircle2,Shield,Zap,Brain,Clock,MapPin,Search} from 'lucide-react';

export default function LandingPage(){
  const fadeIn={
    initial:{opacity:0,y:20},
    animate:{opacity:1,y:0},
    transition:{duration:0.6}
  };

  return(
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-100">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">D</div>
            <span className="text-xl font-bold text-slate-900">Drishti-X</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#home" className="hover:text-blue-600 transition-colors">Home</a>
            <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-blue-600 transition-colors">How It Works</a>
            <a href="#contact" className="hover:text-blue-600 transition-colors">Contact</a>
          </div>

          <Link href="/login">
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-full font-medium transition-all shadow-lg shadow-blue-600/20">
              Get Started
            </button>
          </Link>
        </div>
      </nav>

      <section id="home" className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-50/50 rounded-full blur-3xl -z-10 translate-x-1/3 -translate-y-1/4"></div>

        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={fadeIn.initial} animate={fadeIn.animate} transition={fadeIn.transition}>
            <div className="inline-block px-4 py-1.5 bg-blue-50 text-blue-700 font-semibold rounded-full text-sm mb-6">
              AI-Powered Medical Imaging
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
              Early Disease<br/>
              Detection<br/>
              <span className="text-blue-600">Made Accessible</span>
            </h1>
            <p className="text-lg text-slate-600 mb-8 max-w-lg leading-relaxed">
              Empowering healthcare professionals in resource-limited settings with AI-driven diagnostic tools for X-rays and CT scans. Detect tuberculosis, pneumonia, and fractures with precision.
            </p>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-xl shadow-blue-600/20 hover:scale-105">
                  Start Analyzing <ArrowRight className="w-5 h-5"/>
                </button>
              </Link>
              
            </div>

            <div className="mt-12 flex items-center gap-12 border-t border-slate-100 pt-8">
              <div>
                <p className="text-3xl font-bold text-slate-900">98%</p>
                <p className="text-sm text-slate-500">Accuracy</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-900">&lt;2s</p>
                <p className="text-sm text-slate-500">Analysis Time</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-900">24/7</p>
                <p className="text-sm text-slate-500">Availability</p>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} transition={{duration:0.8,delay:0.2}} className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
              <div className="h-[500px] bg-slate-200 w-full flex items-center justify-center relative bg-[url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=2070')] bg-cover bg-center">
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
              </div>

              <motion.div animate={{y:[0,-10,0]}} transition={{duration:4,repeat:Infinity,ease:"easeInOut"}} className="absolute bottom-8 left-8 right-8 bg-white/95 backdrop-blur rounded-xl p-4 shadow-lg flex items-center gap-4 border border-slate-100">
                <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="text-green-600 w-6 h-6"/>
                </div>
                <div>
                  <p className="font-bold text-slate-900">Analysis Complete</p>
                  <p className="text-xs text-slate-500">No abnormalities detected in upper lobe.</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Powerful Features Built for Healthcare</h2>
            <p className="text-slate-600">Our AI platform combines state-of-the-art technology with practical features designed for real-world medical environments.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
              <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6 text-blue-600">
                <Activity className="w-6 h-6"/>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">High Accuracy & Sensitivity</h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Advanced deep learning models trained on diverse datasets achieve 98%+ accuracy in detecting early-stage abnormalities.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
              <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6 text-blue-600">
                <MapPin className="w-6 h-6"/>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Contour Mapping & Localization</h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Precise visual overlays highlight abnormal regions, making it easy to identify lesions and fractures instantly.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
              <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6 text-blue-600">
                <Brain className="w-6 h-6"/>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Explainable AI Reasoning</h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Transparent AI decisions with detailed explanations of diagnostic conclusions to build user trust.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
              <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6 text-blue-600">
                <Shield className="w-6 h-6"/>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Robust to Image Quality</h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Works effectively with varying image resolutions and quality levels, handling noise common in low-resource settings.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
              <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6 text-blue-600">
                <Zap className="w-6 h-6"/>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Fast & Efficient Processing</h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Optimized algorithms deliver results in under 2 seconds, even on limited computational resources.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
              <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6 text-blue-600">
                <Search className="w-6 h-6"/>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Multi-Disease Detection</h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Simultaneously screens for tuberculosis, pneumonia, bone fractures, and other critical conditions.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-blue-600 py-20 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">Designed for Resource-Constrained Settings</h2>
            <p className="text-blue-100 leading-relaxed mb-8">
              Drishti-X is specifically optimized for rural hospitals and clinics with limited infrastructure. Our lightweight architecture ensures fast, reliable performance regardless of your location or equipment.
            </p>
            <div className="grid grid-cols-3 gap-8">
              <div>
                <p className="text-3xl font-bold">50+</p>
                <p className="text-sm text-blue-200">Countries</p>
              </div>
              <div>
                <p className="text-3xl font-bold">1M+</p>
                <p className="text-sm text-blue-200">Scans Analyzed</p>
              </div>
              <div>
                <p className="text-3xl font-bold">10K+</p>
                <p className="text-sm text-blue-200">Healthcare Workers</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl">
            <h3 className="font-semibold text-lg mb-6">Performance Metrics</h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Diagnostic Accuracy</span>
                  <span>90%+</span>
                </div>
                <div className="h-2 bg-blue-900/30 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-300 w-[98%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Processing Speed</span>
                  <span>1.8s avg</span>
                </div>
                <div className="h-2 bg-blue-900/30 rounded-full overflow-hidden">
                  <div className="h-full bg-green-400 w-[95%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>User Satisfaction</span>
                  <span>4.9/5</span>
                </div>
                <div className="h-2 bg-blue-900/30 rounded-full overflow-hidden">
                  <div className="h-full bg-yellow-400 w-[96%]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer id="contact" className="bg-slate-900 text-slate-300 py-20">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">D</div>
              <span className="text-xl font-bold text-white">Drishti-X</span>
            </div>
            <p className="mb-6 max-w-sm text-slate-400">
              Revolutionizing medical diagnostics with accessible AI technology for everyone, everywhere.
            </p>
            <div className="space-y-3">
              <p className="flex items-center gap-3"><MapPin className="w-5 h-5 text-blue-500"/> 123 Innovation Drive, Tech Park</p>
              <p className="flex items-center gap-3"><Activity className="w-5 h-5 text-blue-500"/> support@drishti-x.com</p>
            </div>
          </div>

          <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700">
            <h3 className="text-white font-bold text-lg mb-4">Get in Touch</h3>
            <form className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="First Name" className="bg-slate-900 border border-slate-700 rounded-lg p-3 w-full focus:outline-none focus:border-blue-500"/>
                <input type="text" placeholder="Last Name" className="bg-slate-900 border border-slate-700 rounded-lg p-3 w-full focus:outline-none focus:border-blue-500"/>
              </div>
              <input type="email" placeholder="Email Address" className="bg-slate-900 border border-slate-700 rounded-lg p-3 w-full focus:outline-none focus:border-blue-500"/>
              <textarea placeholder="Message" rows={3} className="bg-slate-900 border border-slate-700 rounded-lg p-3 w-full focus:outline-none focus:border-blue-500"></textarea>
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </footer>
    </div>
  );
}
