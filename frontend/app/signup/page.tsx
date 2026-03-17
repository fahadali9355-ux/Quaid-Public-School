"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { GraduationCap, Mail, Lock, User, Phone, BookOpen, ArrowRight, Loader2, Info, CheckCircle } from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<"STUDENT" | "TEACHER">("STUDENT");
  const [form, setForm] = useState({ name: "", email: "", password: "", className: "", subject: "", qualification: "", phone: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setMessage(""); setError("");
    try {
      const res = await api.post("/auth/signup", { ...form, role });
      setMessage(res.data.message);
      if (role === "STUDENT") setTimeout(() => router.push("/login"), 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden bg-slate-50">
      {/* Left Side */}
      <motion.div initial={{ x: -100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.6 }} className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-rose-800 to-blue-900 p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.1),transparent)]" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md border border-white/20"><GraduationCap size={32} className="text-rose-100" /></div>
          <h1 className="text-2xl font-bold tracking-wide">Quaid Public School</h1>
        </div>
        <div className="relative z-10 mb-20">
          <h2 className="text-5xl font-extrabold leading-tight mb-6">Join Our Community</h2>
          <p className="text-rose-50 text-lg max-w-md leading-relaxed opacity-90">Create your account to access the school management portal. Students get instant access, teachers require admin approval.</p>
        </div>
        <div className="relative z-10 text-rose-200/80 text-sm font-medium">© 2026 Quaid Public School</div>
      </motion.div>

      {/* Right Side - Form */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 bg-white overflow-y-auto">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex justify-center mb-6">
            <div className="p-4 bg-rose-800 rounded-2xl shadow-lg"><GraduationCap size={40} className="text-white" /></div>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Create Account</h2>
          <p className="text-slate-500 mb-8 font-medium">Select your role and fill in your details</p>

          {/* Role Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl mb-8">
            {(["STUDENT", "TEACHER"] as const).map(r => (
              <button key={r} onClick={() => setRole(r)} className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${role === r ? "bg-rose-700 text-white shadow-md" : "text-slate-500 hover:text-slate-700"}`}>
                {r === "STUDENT" ? "🎓 Student" : "📚 Teacher"}
              </button>
            ))}
          </div>

          {role === "TEACHER" && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex gap-3">
              <Info size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700 font-medium">Teacher accounts require admin approval before login access is granted.</p>
            </motion.div>
          )}

          {message && <div className="mb-4 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded-r-lg text-sm font-medium flex items-center gap-2"><CheckCircle size={18} /> {message}</div>}
          {error && <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg text-sm font-medium">⚠️ {error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input type="text" name="name" required value={form.name} onChange={handleChange} className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 outline-none bg-slate-50 focus:bg-white font-medium" placeholder="Enter full name" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input type="email" name="email" required value={form.email} onChange={handleChange} className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 outline-none bg-slate-50 focus:bg-white font-medium" placeholder="email@example.com" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input type="password" name="password" required minLength={6} value={form.password} onChange={handleChange} className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 outline-none bg-slate-50 focus:bg-white font-medium" placeholder="Min 6 characters" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">Phone</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input type="text" name="phone" value={form.phone} onChange={handleChange} className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 outline-none bg-slate-50 focus:bg-white font-medium" placeholder="+92 300 1234567" />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {role === "STUDENT" ? (
                <motion.div key="student" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">Class</label>
                  <select name="className" value={form.className} onChange={handleChange} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 outline-none bg-slate-50 font-medium">
                    <option value="">Select Class</option>
                    {["Nursery","Prep","1st","2nd","3rd","4th","5th","6th","7th","8th","9th","10th"].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </motion.div>
              ) : (
                <motion.div key="teacher" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Subject</label>
                    <div className="relative">
                      <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                      <input type="text" name="subject" value={form.subject} onChange={handleChange} className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 outline-none bg-slate-50 focus:bg-white font-medium" placeholder="e.g. Mathematics" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Qualification</label>
                    <input type="text" name="qualification" value={form.qualification} onChange={handleChange} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 outline-none bg-slate-50 focus:bg-white font-medium" placeholder="e.g. M.Sc Mathematics" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button type="submit" disabled={loading} className="w-full mt-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white font-bold py-3.5 rounded-xl transition-all shadow-[0_4px_14px_0_rgba(13,148,136,0.3)] flex justify-center items-center group disabled:opacity-70">
              {loading ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : <>Create Account <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" /></>}
            </button>
          </form>

          <p className="mt-8 text-center text-slate-600 font-medium">
            Already have an account? <Link href="/login" className="text-rose-600 hover:underline font-bold">Sign In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}