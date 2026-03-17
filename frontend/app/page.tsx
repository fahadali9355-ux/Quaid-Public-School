"use client";

import { useState, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  ChevronLeft, ChevronRight, Award, Star, MessageSquare,
  Send, Quote, BookOpen, Users, GraduationCap, MapPin, Phone, Mail
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import api from "@/lib/api";

interface Banner {
  id: string; studentName: string; rollNumber: string;
  marks: string; totalMarks: string; imageUrl: string;
}

interface FeedbackItem {
  id: string; name: string; message: string; rating: number;
}

// Fallback banners
const FALLBACK_BANNERS: Banner[] = [
  { id: "1", studentName: "Ali Raza", rollNumber: "B-20456", marks: "1050", totalMarks: "1100", imageUrl: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=800&auto=format&fit=crop" },
  { id: "2", studentName: "Ayesha Khan", rollNumber: "B-20488", marks: "1045", totalMarks: "1100", imageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=800&auto=format&fit=crop" },
  { id: "3", studentName: "Bilal Ahmed", rollNumber: "B-20512", marks: "1030", totalMarks: "1100", imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop" },
];

export default function LandingPage() {
  const [banners, setBanners] = useState<Banner[]>(FALLBACK_BANNERS);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [current, setCurrent] = useState(0);
  const [feedbackForm, setFeedbackForm] = useState({ name: "", message: "", rating: "5" });
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => {
    api.get("/public/banners").then(r => { if (r.data.length) setBanners(r.data); }).catch(() => {});
    api.get("/public/feedback").then(r => setFeedback(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (banners.length === 0) return;
    const timer = setInterval(() => setCurrent(prev => (prev === banners.length - 1 ? 0 : prev + 1)), 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const nextSlide = () => setCurrent(current === banners.length - 1 ? 0 : current + 1);
  const prevSlide = () => setCurrent(current === 0 ? banners.length - 1 : current - 1);

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/public/feedback", feedbackForm);
      setFeedbackMsg(res.data.message);
      setFeedbackForm({ name: "", message: "", rating: "5" });
    } catch { setFeedbackMsg("Failed to submit. Please try again."); }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-rose-200 overflow-x-hidden">
      <Header />

      {/* EXACT REFERENCE MATCH HERO SECTION (ANIMATED) */}
      <section className="relative w-full overflow-hidden bg-slate-900 pt-32 pb-24 md:pt-40 md:pb-32">
        {/* Background Image & Blue Overlay */}
        <div className="absolute inset-0 z-0">
          <motion.img 
            initial={{ scale: 1.1, filter: "blur(10px)" }}
            animate={{ scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            src="https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=2000&auto=format&fit=crop" 
            alt="School Exterior" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#2563eb]/60 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1e3a8a]/70 via-[#1e40af]/60 to-[#1e3a8a]/80" />
        </div>
        
        {/* Main Content */}
        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 flex flex-col items-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="border border-[#eab308]/50 bg-transparent rounded-full px-5 py-1 mb-8"
          >
            <span className="text-[#facc15] text-[13px] md:text-sm font-medium tracking-wide">Welcome to Excellence</span>
          </motion.div>

          <motion.h3 
            initial={{ opacity: 0, scale: 0.95, y: 20 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
            className="font-serif text-5xl md:text-7xl lg:text-[5rem] xl:text-[6rem] font-bold text-white mb-6 tracking-normal drop-shadow-md"
          >
            Quaid Public School
          </motion.h3>

          <motion.p 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.6 }}
            className="text-base md:text-lg lg:text-xl text-white/90 max-w-3xl mx-auto mb-12 font-light leading-relaxed tracking-wide"
          >
            Nurturing minds, building character, and shaping the leaders of tomorrow through excellence in education and moral values.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.8 }}
            className="flex flex-row gap-4 mb-20 md:mb-24"
          >
            <Link href="/signup" className="bg-[#eab308] hover:bg-[#ca8a04] text-slate-900 font-semibold px-6 py-3 md:px-8 md:py-3.5 rounded-lg flex items-center justify-center gap-2 transition-colors duration-200 shadow-lg shadow-black/20 hover:-translate-y-0.5 transform">
              Get Started <ChevronRight size={18} className="stroke-[2.5]" />
            </Link>
            <Link href="#about" className="border border-white/30 hover:bg-white/10 text-white font-medium px-6 py-3 md:px-8 md:py-3.5 rounded-lg flex items-center justify-center transition-colors duration-200 backdrop-blur-sm shadow-lg shadow-black/10 hover:-translate-y-0.5 transform">
              Learn More
            </Link>
          </motion.div>
        </div>

        {/* 3 Glass Overlapping Cards */}
        <div className="relative z-20 w-full max-w-[1000px] mx-auto px-6 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-8">
            <AnimatePresence>
              {[
                { icon: GraduationCap, num: "2000+", label: "Students", delay: 1.0 },
                { icon: Users, num: "100+", label: "Faculty", delay: 1.2 },
                { icon: Award, num: "25+", label: "Years", delay: 1.4 },
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: item.delay, type: "spring", stiffness: 50 }}
                  className="bg-white/[0.08] backdrop-blur-md rounded-2xl p-8 flex flex-col items-center text-center shadow-[0_8px_32px_rgba(0,0,0,0.2)] hover:bg-white/[0.12] transition-colors border border-white/5 hover:border-white/20"
                >
                  <item.icon className="text-[#facc15] w-7 h-7 mb-4 flex-shrink-0" strokeWidth={1.5} />
                  <div className="text-3xl md:text-4xl font-serif font-bold text-white mb-1.5 tracking-tight">{item.num}</div>
                  <div className="text-[13px] text-white/80 tracking-wide font-normal">{item.label}</div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* TOP ACHIEVERS (BANNER SLIDER MOVED DOWN) */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-rose-50 rounded-full blur-[100px] -z-10 translate-x-1/2 -translate-y-1/2" />
        <div className="max-w-7xl mx-auto px-6">
          <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">Our Proud Achievers</h2>
            <div className="w-24 h-1.5 bg-gradient-to-r from-rose-400 to-red-500 mx-auto rounded-full mb-6" />
            <p className="text-slate-500 font-medium text-lg max-w-2xl mx-auto">Celebrating the outstanding academic success of our brilliant students who have made us proud.</p>
          </motion.div>

          <div className="relative bg-slate-900 rounded-[2rem] p-8 md:p-12 shadow-2xl overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
            <AnimatePresence mode="wait">
              {banners.length > 0 && (
                <motion.div
                  key={current}
                  initial={{ opacity: 0, filter: "blur(10px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(10px)" }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col md:flex-row items-center justify-between gap-8 md:gap-16 relative z-10"
                >
                  <div className="w-full md:w-5/12 flex justify-center">
                    <div className="relative group perspective-1000">
                      <div className="absolute inset-0 bg-gradient-to-tr from-rose-400 to-red-400 rounded-2xl blur-xl opacity-40 group-hover:opacity-60 transition duration-500" />
                      <div className="relative border-4 border-slate-700 rounded-2xl overflow-hidden shadow-2xl w-[260px] h-[340px] md:w-[320px] md:h-[400px] transition-transform duration-500 group-hover:rotate-y-12">
                        <img src={banners[current].imageUrl} alt={banners[current].studentName} className="w-full h-full object-cover" loading="lazy" />
                      </div>
                    </div>
                  </div>
                  <div className="w-full md:w-7/12 text-center md:text-left">
                    <h3 className="text-4xl md:text-6xl font-black mb-3 text-white">{banners[current].studentName}</h3>
                    <div className="inline-flex items-center px-4 py-2 bg-slate-800 rounded-lg text-rose-300 font-bold mb-8 border border-slate-700 shadow-inner">
                      Roll Number: <span className="ml-2 text-white">{banners[current].rollNumber}</span>
                    </div>
                    
                    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-6 md:p-8 rounded-2xl inline-block max-w-full">
                      <span className="text-slate-400 font-semibold uppercase tracking-widest text-sm mb-1 block">Board Examination Score</span>
                      <div className="flex items-baseline justify-center md:justify-start gap-2">
                        <span className="text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-red-200">{banners[current].marks}</span>
                        <span className="text-2xl md:text-3xl text-slate-500 font-bold">/ {banners[current].totalMarks}</span>
                      </div>
                      
                      {/* Visual progress bar */}
                      <div className="w-full h-3 bg-slate-800 rounded-full mt-6 overflow-hidden">
                        <motion.div 
                          className="h-full bg-gradient-to-r from-rose-500 to-red-400 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${(parseInt(banners[current].marks) / parseInt(banners[current].totalMarks)) * 100}%` }}
                          transition={{ duration: 1, delay: 0.2 }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Slider Controls */}
            <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-rose-500 text-white backdrop-blur-md transition-all z-20 hover:scale-110">
              <ChevronLeft size={20} />
            </button>
            <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-rose-500 text-white backdrop-blur-md transition-all z-20 hover:scale-110">
              <ChevronRight size={20} />
            </button>
            
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
              {banners.map((_, i) => (
                <button key={i} onClick={() => setCurrent(i)} className={`h-2 rounded-full transition-all duration-300 ${i === current ? "bg-rose-400 w-8" : "bg-white/20 w-2 hover:bg-white/50"}`} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION - REDESIGNED */}
      <motion.section id="about" className="py-24 bg-slate-50" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="order-2 md:order-1 relative">
              <div className="grid grid-cols-2 gap-4">
                <img src="https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=800&auto=format&fit=crop" alt="Students" className="rounded-2xl shadow-lg mt-8" />
                <img src="https://images.unsplash.com/photo-1427504494785-319ce8372ac0?q=80&w=800&auto=format&fit=crop" alt="Library" className="rounded-2xl shadow-lg" />
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-2xl shadow-2xl flex flex-col items-center justify-center text-center">
                <div className="text-4xl font-black text-rose-600 mb-1">15+</div>
                <div className="text-sm font-bold text-slate-600 uppercase tracking-wide">Years of<br/>Excellence</div>
              </div>
            </div>
            
            <div className="order-1 md:order-2">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-100 border border-rose-200 text-rose-700 font-bold text-sm uppercase mb-6">
                About Our Institution
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">Shaping the Leaders of Tomorrow</h2>
              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                At Quaid Public School, we are committed to providing a nurturing and stimulating environment where young minds can thrive. Since 2006, our vision has been to cultivate excellence, moral values, and academic brilliance.
              </p>
              
              <div className="space-y-4 mb-8">
                {[
                  { icon: BookOpen, text: "Modern Curriculum & Facilities" },
                  { icon: Users, text: "Highly Qualified Faculty" },
                  { icon: GraduationCap, text: "Focus on Holistic Development" }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-white shadow flex items-center justify-center text-rose-600">
                      <item.icon size={20} />
                    </div>
                    <span className="text-slate-800 font-bold text-lg">{item.text}</span>
                  </div>
                ))}
              </div>
              
              <Link href="/about" className="inline-flex items-center gap-2 px-8 py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-rose-700 transition shadow-lg">
                Discover Our Story <ChevronRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </motion.section>

      {/* LEADERSHIP SECTION - REDESIGNED */}
      <section id="leadership" className="py-24 bg-white relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-64 h-64 border-[40px] border-slate-50 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-rose-50 rounded-full blur-3xl -z-10 translate-x-1/3 translate-y-1/3" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div className="text-center mb-20" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="text-rose-600 font-bold tracking-widest uppercase text-sm mb-2 block">Guided by Experience</span>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 mt-2">Our Leadership</h2>
            <div className="w-24 h-1.5 bg-slate-900 mx-auto rounded-full" />
          </motion.div>
          
          <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            {[
              { 
                name: "Syed Fakhir Imam", 
                role: "Founder & Chairman", 
                desc: "Dedicated to bringing quality education and modern facilities to our community, laying the foundation of Quaid Public School.",
                image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&auto=format&fit=crop"
              },
              { 
                name: "Syed Mehdi Hassan Shah", 
                role: "Principal", 
                desc: "Leading the academic faculty with years of experience, ensuring every student reaches their maximum potential.",
                image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&auto=format&fit=crop"
              },
            ].map((leader, i) => (
              <motion.div 
                key={leader.name} 
                initial={{ opacity: 0, y: 40 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                viewport={{ once: true }} 
                transition={{ duration: 0.6, delay: i * 0.2 }} 
                className="group relative bg-white rounded-3xl p-8 md:p-10 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_50px_-15px_rgba(13,148,136,0.3)] transition-all duration-500 border border-slate-100 flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left hover:-translate-y-2"
              >
                <div className="relative flex-shrink-0">
                  <div className="absolute inset-0 bg-rose-500 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
                  <div className="w-32 h-32 md:w-40 md:h-40 relative rounded-full overflow-hidden border-4 border-white shadow-xl isolate z-10">
                    <img src={leader.image} alt={leader.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  </div>
                </div>
                
                <div className="flex-1">
                  <h3 className="text-2xl font-black text-slate-900 mb-1 group-hover:text-rose-700 transition-colors">{leader.name}</h3>
                  <p className="text-rose-600 font-bold text-sm uppercase tracking-wider mb-4">{leader.role}</p>
                  <div className="w-12 h-1 bg-slate-200 mb-4 mx-auto md:mx-0 group-hover:bg-rose-400 transition-colors" />
                  <p className="text-slate-600 leading-relaxed">{leader.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION - REDESIGNED */}
      <section className="py-24 bg-slate-900 relative overflow-hidden">
        {/* Background Patterns */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-rose-400 via-slate-900 to-slate-900" />
        <div className="absolute top-0 w-full h-px bg-gradient-to-r from-transparent via-rose-500/50 to-transparent" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div className="text-center mb-20" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6">Voices of Our Community</h2>
            <p className="text-rose-200/80 font-medium text-lg max-w-2xl mx-auto">Hear what parents, alumni, and students have to say about their journey with Quaid Public School.</p>
          </motion.div>

          {feedback.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-8 mb-24">
              {feedback.slice(0, 6).map((f, i) => (
                <motion.div 
                  key={f.id} 
                  initial={{ opacity: 0, y: 30 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  viewport={{ once: true }} 
                  transition={{ delay: i * 0.1 }} 
                  className="bg-slate-800/50 backdrop-blur-md p-8 rounded-3xl border border-slate-700/50 hover:border-rose-500/50 hover:bg-slate-800 transition-all duration-300 relative group"
                >
                  <Quote size={40} className="text-slate-700 absolute top-6 right-6 group-hover:text-rose-500/30 transition-colors" />
                  <div className="flex gap-1 mb-6">
                    {Array.from({ length: f.rating }).map((_, j) => (
                      <Star key={j} size={18} className="text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-300 text-lg leading-relaxed mb-8 italic relative z-10">&ldquo;{f.message}&rdquo;</p>
                  
                  <div className="mt-auto border-t border-slate-700/50 pt-6 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-rose-600 flex justify-center items-center text-white font-bold text-lg">
                      {f.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-white tracking-wide">{f.name}</p>
                      <p className="text-slate-400 text-xs uppercase tracking-wider">Verified Review</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-400 mb-16 italic text-lg opacity-60">Curating the best experiences from our community...</p>
          )}

          {/* Feedback Form - Modernized */}
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="max-w-2xl mx-auto relative isolate">
            <div className="absolute inset-0 bg-gradient-to-b from-rose-500/20 to-transparent blur-2xl -z-10 rounded-3xl" />
            <div className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-bl-full -z-10" />
              
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-600">
                  <MessageSquare size={28} />
                </div>
                <h3 className="text-2xl md:text-3xl font-black text-slate-900">Share Your Experience</h3>
                <p className="text-slate-500 mt-2 font-medium">We appreciate your valuable feedback</p>
              </div>

              {feedbackMsg && (
                <div className="mb-8 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl font-bold flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500" /> {feedbackMsg}
                </div>
              )}
              
              <form onSubmit={handleFeedbackSubmit} className="space-y-6 relative z-10">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-bold text-slate-700 ml-1 block mb-2">Full Name</label>
                    <input type="text" placeholder="John Doe" required value={feedbackForm.name} onChange={e => setFeedbackForm({ ...feedbackForm, name: e.target.value })} className="w-full px-5 py-4 border-2 border-slate-100 rounded-2xl focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all bg-slate-50 focus:bg-white font-medium text-slate-800" />
                  </div>
                  <div>
                    <label className="text-sm font-bold text-slate-700 ml-1 block mb-2">Rating</label>
                    <select value={feedbackForm.rating} onChange={e => setFeedbackForm({ ...feedbackForm, rating: e.target.value })} className="w-full px-5 py-4 border-2 border-slate-100 rounded-2xl bg-slate-50 focus:bg-white font-medium text-slate-800 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all appearance-none cursor-pointer">
                      {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-bold text-slate-700 ml-1 block mb-2">Your Message</label>
                  <textarea placeholder="Tell us what you loved..." required rows={4} value={feedbackForm.message} onChange={e => setFeedbackForm({ ...feedbackForm, message: e.target.value })} className="w-full px-5 py-4 border-2 border-slate-100 rounded-2xl focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all bg-slate-50 focus:bg-white font-medium text-slate-800 resize-none" />
                </div>
                
                <button type="submit" className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-rose-700 transition-colors flex items-center justify-center gap-2 shadow-[0_10px_20px_-10px_rgba(0,0,0,0.5)] group">
                  <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> Submit Review
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}