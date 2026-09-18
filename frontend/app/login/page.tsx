"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { GraduationCap, Mail, Lock, ArrowRight, Loader2, Shield, Eye, EyeOff, User, Phone, FileText, CheckCircle } from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";

import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";

const CLASSES = ["Nursery", "Prep", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [loginType, setLoginType] = useState<"STUDENT" | "TEACHER">("STUDENT");
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Google Student Onboarding Modal State
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingLoading, setOnboardingLoading] = useState(false);
  const [onboardingError, setOnboardingError] = useState("");
  const [onboardingData, setOnboardingData] = useState({
    name: "",
    className: "",
    rollNo: "",
    phone: ""
  });

  // Safe fallback for Google Client ID
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "532164131720-ue06c6dnkvp24dgv8khaphcae8gouir1.apps.googleusercontent.com";

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      setLoading(true);
      setError("");
      
      const res = await api.post("/auth/google", { 
        idToken: credentialResponse.credential,
        role: loginType // Send selected role to backend
      });
      
      const { token, role, name, userId, needsProfileCompletion, student } = res.data;
      login(token, { name, role, userId });

      if (role === "STUDENT" && needsProfileCompletion) {
        setOnboardingData({
          name: student?.name || name || "",
          className: student?.className || "",
          rollNo: student?.rollNo || "",
          phone: student?.phone || ""
        });
        setShowOnboarding(true);
        setLoading(false);
      } else {
        if (role === "ADMIN") router.push("/admin");
        else if (role === "TEACHER") router.push("/teacher");
        else router.push("/dashboard");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Google Login failed.");
      setLoading(false);
    }
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOnboardingLoading(true);
    setOnboardingError("");
    try {
      await api.put("/student/profile", onboardingData);
      
      // Update local auth store name if student edited it
      if (onboardingData.name) {
        const current = useAuthStore.getState();
        if (current.user && current.token) {
          login(current.token, { ...current.user, name: onboardingData.name });
        }
      }

      router.push("/dashboard");
    } catch (err: any) {
      setOnboardingError(err.response?.data?.message || "Error saving profile. Please check your details.");
      setOnboardingLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); 
    setError("");
    
    try {
      const response = await api.post("/auth/login", { 
        ...formData, 
        role: loginType 
      });
      
      const { token, role, name, userId } = response.data;
      login(token, { name, role, userId });
      
      if (role === "ADMIN") router.push("/admin");
      else if (role === "TEACHER") router.push("/teacher");
      else router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid email or password.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden bg-slate-50 relative">
      {/* Left Side */}
      <motion.div initial={{ x: -100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.6 }} className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-rose-800 to-blue-900 p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.1),transparent)]" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md border border-white/20"><Shield size={32} className="text-rose-100" /></div>
          <h1 className="text-2xl font-bold tracking-wide">Quaid Public School</h1>
        </div>
        <div className="relative z-10 mb-20">
          <h2 className="text-5xl font-extrabold leading-tight mb-6">Welcome Back!</h2>
          <p className="text-rose-50 text-lg max-w-md leading-relaxed opacity-90">Access your dashboard to view results, manage fees, and stay updated with school activities. Excellence since 2006.</p>
        </div>
        <div className="relative z-10 text-rose-200/80 text-sm font-medium">© 2026 Quaid Public School</div>
      </motion.div>

      {/* Right Side */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex justify-center mb-6">
            <div className="p-4 bg-rose-800 rounded-2xl shadow-lg"><Shield size={40} className="text-white" /></div>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Sign In</h2>
          <p className="text-slate-500 mb-8 font-medium">Enter your credentials to continue</p>

          {/* Login Type Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl mb-8">
            {(["STUDENT", "TEACHER"] as const).map(t => (
              <button key={t} type="button" onClick={() => setLoginType(t)} className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${loginType === t ? "bg-rose-700 text-white shadow-md" : "text-slate-500 hover:text-slate-700"}`}>
                {t === "STUDENT" ? "🎓 Student" : "📚 Teacher"}
              </button>
            ))}
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg text-sm font-medium">⚠️ {error}</motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-rose-600 transition-colors" />
                <input type="email" name="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full pl-12 pr-4 py-3.5 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-rose-500/20 focus:border-rose-600 transition-all outline-none bg-slate-50 focus:bg-white font-medium text-slate-800" placeholder="email@example.com" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-sm font-bold text-slate-700">Password</label>
                <Link href="/forgot-password" title="sm" className="text-xs font-bold text-rose-700 hover:underline transition-colors">Forgot password?</Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-rose-600 transition-colors" />
                <input type={showPassword ? "text" : "password"} name="password" required value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} className="w-full pl-12 pr-12 py-3.5 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-rose-500/20 focus:border-rose-600 transition-all outline-none bg-slate-50 focus:bg-white font-medium text-slate-800" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-600 transition-colors">
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full mt-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white font-bold py-3.5 rounded-xl transition-all shadow-[0_4px_14px_0_rgba(13,148,136,0.3)] flex justify-center items-center group disabled:opacity-70">
              {loading ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : <>Sign In <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" /></>}
            </button>
          </form>

          <div className="mt-8 flex items-center gap-4 text-slate-400">
            <div className="h-px flex-1 bg-slate-200"></div>
            <span className="text-xs font-bold uppercase tracking-wider">Or continue with</span>
            <div className="h-px flex-1 bg-slate-200"></div>
          </div>

          <div className="mt-8 flex justify-center">
            {googleClientId ? (
              <GoogleOAuthProvider clientId={googleClientId}>
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError("Google Login Failed")}
                  useOneTap
                  theme="outline"
                  size="large"
                  shape="pill"
                  width="100%"
                />
              </GoogleOAuthProvider>
            ) : (
              <div className="text-sm text-red-500 font-bold border border-red-200 p-3 rounded-lg bg-red-50">
                Google Client ID missing in .env file
              </div>
            )}
          </div>

          <div className="mt-8 pt-6 border-t text-center">
            <p className="text-slate-500 font-medium">Don't have an account? <Link href="/signup" className="text-rose-700 font-bold hover:text-rose-800 transition-colors">Sign Up</Link></p>
          </div>
        </div>
      </motion.div>

      {/* =========================================================
          GOOGLE STUDENT ONBOARDING PROFILE COMPLETION MODAL
         ========================================================= */}
      <AnimatePresence>
        {showOnboarding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl border border-slate-100"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-rose-100 text-rose-700 rounded-2xl">
                  <GraduationCap size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900">Complete Student Profile</h3>
                  <p className="text-slate-500 text-sm font-medium">Please enter your school details to proceed</p>
                </div>
              </div>

              {onboardingError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
                  ⚠️ {onboardingError}
                </div>
              )}

              <form onSubmit={handleOnboardingSubmit} className="space-y-4">
                {/* 1. Full Name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={onboardingData.name}
                      onChange={e => setOnboardingData({ ...onboardingData, name: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-600 outline-none font-medium bg-slate-50 focus:bg-white"
                      placeholder="Student Full Name"
                    />
                  </div>
                </div>

                {/* 2. Class */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Class</label>
                  <div className="relative">
                    <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <select
                      required
                      value={onboardingData.className}
                      onChange={e => setOnboardingData({ ...onboardingData, className: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-600 outline-none font-medium bg-slate-50 focus:bg-white cursor-pointer"
                    >
                      <option value="">Select Your Class</option>
                      {CLASSES.map(c => (
                        <option key={c} value={c}>{c} Class</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 3. Roll Number */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Roll Number</label>
                  <div className="relative">
                    <FileText className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={onboardingData.rollNo}
                      onChange={e => setOnboardingData({ ...onboardingData, rollNo: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-600 outline-none font-medium bg-slate-50 focus:bg-white"
                      placeholder="e.g. 101 or 24A"
                    />
                  </div>
                </div>

                {/* 4. Phone Number */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Phone Number (Optional)</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      value={onboardingData.phone}
                      onChange={e => setOnboardingData({ ...onboardingData, phone: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-600 outline-none font-medium bg-slate-50 focus:bg-white"
                      placeholder="+92 300 1234567"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={onboardingLoading}
                  className="w-full mt-4 bg-rose-700 hover:bg-rose-800 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-rose-900/20 flex justify-center items-center gap-2 disabled:opacity-70"
                >
                  {onboardingLoading ? (
                    <Loader2 className="animate-spin h-5 w-5" />
                  ) : (
                    <>
                      <span>Save & Go to Dashboard</span>
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}