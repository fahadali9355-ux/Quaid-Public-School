"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { LayoutDashboard, FileText, Users, User as UserIcon, Upload, CheckCircle, Loader2 } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function UploadResults() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("TEACHER");
  const [students, setStudents] = useState<any[]>([]);
  const [form, setForm] = useState({ studentId: "", subject: "", examType: "Mid-Term", marks: "", totalMarks: "100" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { if (ready) api.get("/teacher/students").then(r => setStudents(r.data.students || [])).catch(() => {}); }, [ready]);

  if (!ready) return null;

  const menuItems = [
    { href: "/teacher", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { href: "/teacher/results", label: "Upload Results", icon: <Upload size={20} /> },
    { href: "/teacher/students", label: "My Students", icon: <Users size={20} /> },
    { href: "/teacher/profile", label: "Profile", icon: <UserIcon size={20} /> },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setMsg(""); setError("");
    try {
      const res = await api.post("/teacher/results", form);
      setMsg(res.data.message);
      setForm({ ...form, studentId: "", marks: "" });
    } catch (err: any) { setError(err.response?.data?.message || "Failed to submit."); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar title="QPS Portal" subtitle="Teacher" menuItems={menuItems} />
      <main className="flex-1 md:ml-64 p-8">
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-extrabold text-slate-900 mb-8">Upload Student Results</motion.h1>

        <div className="max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-xl mb-6 font-medium">⚠️ Results are submitted with &quot;Pending&quot; status and require admin approval before students can view them.</p>

            {msg && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-xl text-sm font-medium flex items-center gap-2"><CheckCircle size={16} /> {msg}</div>}
            {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-xl text-sm font-medium">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-sm font-bold text-slate-700 mb-1 block">Student</label>
                <select required value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none bg-slate-50 font-medium">
                  <option value="">Select Student</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name} — {s.className} {s.rollNo ? `(${s.rollNo})` : ""}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Subject</label>
                  <input type="text" required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none bg-slate-50 font-medium" placeholder="e.g. Mathematics" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Exam Type</label>
                  <select value={form.examType} onChange={e => setForm({ ...form, examType: e.target.value })} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none bg-slate-50 font-medium">
                    <option value="Mid-Term">Mid-Term</option>
                    <option value="Final">Final</option>
                    <option value="Test">Test</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Marks Obtained</label>
                  <input type="number" required min={0} value={form.marks} onChange={e => setForm({ ...form, marks: e.target.value })} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none bg-slate-50 font-medium" placeholder="85" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Total Marks</label>
                  <input type="number" required min={1} value={form.totalMarks} onChange={e => setForm({ ...form, totalMarks: e.target.value })} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none bg-slate-50 font-medium" placeholder="100" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-rose-700 text-white font-bold py-3.5 rounded-xl hover:bg-rose-800 transition flex items-center justify-center gap-2 disabled:opacity-70 shadow-lg shadow-rose-700/20">
                {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <><Upload size={18} /> Submit Result</>}
              </button>
            </form>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
