"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { LayoutDashboard, Upload, Users, User as UserIcon, Plus, Loader2, CheckCircle, Search, ChevronLeft, ChevronRight } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function TeacherStudents() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("TEACHER");
  const [students, setStudents] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", className: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const fetchStudents = () => {
    api.get(`/teacher/students?page=${page}&limit=10`).then(r => {
      setStudents(r.data.students || []);
      setTotal(r.data.total || 0);
      setTotalPages(r.data.totalPages || 1);
    }).catch(() => {});
  };

  useEffect(() => { if (ready) fetchStudents(); }, [ready, page]);

  if (!ready) return null;

  const menuItems = [
    { href: "/teacher", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { href: "/teacher/results", label: "Upload Results", icon: <Upload size={20} /> },
    { href: "/teacher/students", label: "My Students", icon: <Users size={20} /> },
    { href: "/teacher/profile", label: "Profile", icon: <UserIcon size={20} /> },
  ];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setMsg("");
    try {
      await api.post("/teacher/students", form);
      setMsg("Student added!"); setForm({ name: "", email: "", className: "", phone: "" });
      fetchStudents(); setShowAdd(false);
    } catch (err: any) { setMsg(err.response?.data?.message || "Failed"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar title="QPS Portal" subtitle="Teacher" menuItems={menuItems} />
      <main className="flex-1 md:ml-64 p-8">
        <div className="flex justify-between items-center mb-8">
          <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-extrabold text-slate-900">My Students ({total})</motion.h1>
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-5 py-2.5 bg-rose-700 text-white font-bold rounded-xl hover:bg-rose-800 transition shadow-md">
            <Plus size={18} /> Add Student
          </button>
        </div>

        {showAdd && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6 max-w-xl">
            {msg && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">{msg}</div>}
            <form onSubmit={handleAdd} className="grid grid-cols-2 gap-4">
              <input type="text" required placeholder="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" />
              <input type="email" required placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" />
              <input type="text" placeholder="Class" value={form.className} onChange={e => setForm({ ...form, className: e.target.value })} className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" />
              <input type="text" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" />
              <button type="submit" disabled={loading} className="col-span-2 bg-rose-700 text-white font-bold py-3 rounded-xl hover:bg-rose-800 transition disabled:opacity-70">
                {loading ? "Adding..." : "Add Student"}
              </button>
            </form>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100"><tr>{["Name", "Class", "Roll No", "Phone"].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {students.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-bold text-slate-800">{s.name}</td>
                    <td className="px-6 py-4 text-slate-600">{s.className}</td>
                    <td className="px-6 py-4 text-slate-600">{s.rollNo || "—"}</td>
                    <td className="px-6 py-4 text-slate-600">{s.phone || "—"}</td>
                  </tr>
                ))}
                {students.length === 0 && <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400">No students found.</td></tr>}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-2 rounded-lg border border-slate-200 disabled:opacity-50 hover:bg-slate-50"><ChevronLeft size={18} /></button>
                <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="p-2 rounded-lg border border-slate-200 disabled:opacity-50 hover:bg-slate-50"><ChevronRight size={18} /></button>
              </div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
