"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, ArrowRight, Loader2, Shield, CheckCircle } from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(""); setMsg("");
    try {
      const response = await api.post("/auth/forgot-password", { email });
      setMsg(response.data.message);
      // For testing purposes, if the response contains the token, we show it
      if (response.data.resetToken) {
          console.log("DEBUG: Reset Token is:", response.data.resetToken);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md bg-white rounded-3xl shadow-xl border p-8">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-rose-800 rounded-2xl shadow-lg"><Shield size={40} className="text-white" /></div>
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2 text-center">Forgot Password</h2>
        <p className="text-slate-500 mb-8 font-medium text-center">No worries! Enter your email and we'll send you a reset link.</p>

        {msg && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded-r-lg text-sm font-medium flex items-center gap-2">
            <CheckCircle size={18} /> {msg}
          </motion.div>
        )}

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg text-sm font-medium">⚠️ {error}</motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-rose-600 transition-colors" />
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full pl-12 pr-4 py-3.5 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-rose-500/20 focus:border-rose-600 transition-all outline-none bg-slate-50 focus:bg-white font-medium text-slate-800" placeholder="email@example.com" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full py-4 bg-rose-700 text-white rounded-xl font-bold text-lg hover:bg-rose-800 transition-all shadow-lg shadow-rose-700/20 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed">
            {loading ? <Loader2 className="animate-spin" size={20} /> : <>Send Reset Link <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /></>}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t text-center">
          <Link href="/login" className="text-rose-700 font-bold hover:text-rose-800 transition-colors">Back to Login</Link>
        </div>
      </motion.div>
    </div>
  );
}
