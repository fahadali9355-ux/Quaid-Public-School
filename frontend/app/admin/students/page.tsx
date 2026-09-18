"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { useDebounce } from "@/hooks/useDebounce";
import { motion } from "framer-motion";
import { ShieldAlert, Users, BookOpen, CreditCard, FileText, ClipboardList, Image, MessageSquare, DollarSign, Search, ChevronLeft, ChevronRight, Trash2, Edit, Plus, CheckCircle } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function AdminStudents() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("ADMIN");
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1); const [totalPages, setTotalPages] = useState(1); const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", className: "", rollNo: "", phone: "", address: "" });
  const [editForm, setEditForm] = useState({ name: "", className: "", rollNo: "", phone: "", address: "" });
  const [msg, setMsg] = useState("");

  const fetchStudents = () => {
    setLoading(true);
    api.get(`/admin/students?page=${page}&limit=10&search=${debouncedSearch}`).then(r => {
      setStudents(r.data.students); setTotal(r.data.total); setTotalPages(r.data.totalPages);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { if (ready) fetchStudents(); }, [ready, page, debouncedSearch]);

  if (!ready) return null;

  const menuItems = [
    { href: "/admin", label: "Overview", icon: <ShieldAlert size={20} /> },
    { href: "/admin/teachers", label: "Teachers", icon: <BookOpen size={20} /> },
    { href: "/admin/students", label: "Students", icon: <Users size={20} /> },
    { href: "/admin/fees", label: "Fees", icon: <CreditCard size={20} /> },
    { href: "/admin/results", label: "Results", icon: <FileText size={20} /> },
    { href: "/admin/attendance", label: "Attendance", icon: <ClipboardList size={20} /> },
    { href: "/admin/vouchers", label: "Vouchers", icon: <DollarSign size={20} /> },
    { href: "/admin/banners", label: "Banners", icon: <Image size={20} /> },
    { href: "/admin/feedback", label: "Feedback", icon: <MessageSquare size={20} /> },
    { href: "/admin/gallery", label: "Gallery", icon: <Image size={20} /> },
  ];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api.post("/admin/students", form); setMsg("Student created!"); setShowAdd(false); setForm({ name: "", email: "", className: "", rollNo: "", phone: "", address: "" }); fetchStudents(); } catch (err: any) { setMsg(err.response?.data?.message || "Error"); }
    setTimeout(() => setMsg(""), 3000);
  };

  const handleUpdate = async (id: string) => {
    try { await api.put(`/admin/students/${id}`, editForm); setMsg("Student updated!"); setEditId(null); fetchStudents(); } catch (err: any) { setMsg(err.response?.data?.message || "Error"); }
    setTimeout(() => setMsg(""), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this student permanently?")) return;
    try { await api.delete(`/admin/students/${id}`); setMsg("Student deleted!"); fetchStudents(); } catch (err: any) { setMsg(err.response?.data?.message || "Error"); }
    setTimeout(() => setMsg(""), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar title="Admin Panel" subtitle="Control Room" menuItems={menuItems} accentColor="red" />
      <main className="flex-1 md:ml-64 p-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-black text-slate-900">Student Directory ({total})</motion.h1>
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 bg-rose-700 text-white font-bold px-6 py-3 rounded-2xl hover:bg-rose-800 transition shadow-lg shadow-rose-900/20"><Plus size={18} /> Add Student</button>
        </div>

        {msg && <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-2xl border border-green-200 text-sm font-medium flex items-center gap-2"><CheckCircle size={18} /> {msg}</div>}

        {/* Add Student Form */}
        {showAdd && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 rounded-3xl border shadow-sm mb-8">
            <h3 className="font-bold text-slate-800 mb-4">Add New Student</h3>
            <form onSubmit={handleAdd} className="grid md:grid-cols-3 gap-4">
              <input type="text" required placeholder="Full Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" />
              <input type="email" required placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" />
              <input type="text" placeholder="Class" value={form.className} onChange={e => setForm({...form, className: e.target.value})} className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" />
              <input type="text" placeholder="Roll No" value={form.rollNo} onChange={e => setForm({...form, rollNo: e.target.value})} className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" />
              <input type="text" placeholder="Phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" />
              <input type="text" placeholder="Address" value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" />
              <button type="submit" className="col-span-3 bg-rose-700 text-white font-bold py-3 rounded-xl hover:bg-rose-800">Create Student</button>
            </form>
          </motion.div>
        )}

        <div className="mb-6 relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input type="text" placeholder="Search students..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none bg-white font-medium" />
        </div>

        <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b"><tr>{["Name", "Email", "Class", "Roll No", "Phone", "Actions"].map(h => <th key={h} className="px-5 py-4 text-left text-xs font-bold text-slate-500 uppercase">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-32"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-40"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-28"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
                    </tr>
                  ))
                ) : (
                  students.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50 transition">
                      {editId === s.id ? (
                        <>
                          <td className="px-5 py-3"><input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className="w-full px-2 py-1 border rounded-lg text-sm" /></td>
                          <td className="px-5 py-3 text-slate-500 text-sm">{s.user?.email}</td>
                          <td className="px-5 py-3"><input value={editForm.className} onChange={e => setEditForm({...editForm, className: e.target.value})} className="w-full px-2 py-1 border rounded-lg text-sm" /></td>
                          <td className="px-5 py-3"><input value={editForm.rollNo} onChange={e => setEditForm({...editForm, rollNo: e.target.value})} className="w-full px-2 py-1 border rounded-lg text-sm" /></td>
                          <td className="px-5 py-3"><input value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} className="w-full px-2 py-1 border rounded-lg text-sm" /></td>
                          <td className="px-5 py-3 flex gap-1"><button onClick={() => handleUpdate(s.id)} className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold">Save</button><button onClick={() => setEditId(null)} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold">Cancel</button></td>
                        </>
                      ) : (
                        <>
                          <td className="px-5 py-4 font-bold text-slate-800">{s.name}</td>
                          <td className="px-5 py-4 text-slate-500 text-sm">{s.user?.email}</td>
                          <td className="px-5 py-4 text-slate-600">{s.className || "—"}</td>
                          <td className="px-5 py-4"><span className="px-2 py-1 bg-rose-50 text-rose-700 rounded-full text-xs font-bold">{s.rollNo || "Not Assigned"}</span></td>
                          <td className="px-5 py-4 text-slate-600">{s.phone || "—"}</td>
                          <td className="px-5 py-4 flex gap-1">
                            <button onClick={() => { setEditId(s.id); setEditForm({ name: s.name, className: s.className || "", rollNo: s.rollNo || "", phone: s.phone || "", address: s.address || "" }); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={16} /></button>
                            <button onClick={() => handleDelete(s.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))
                )}
                {!loading && students.length === 0 && <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">No students found.</td></tr>}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="p-4 border-t flex items-center justify-between">
              <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-2 rounded-lg border disabled:opacity-50 hover:bg-slate-50"><ChevronLeft size={18} /></button>
                <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="p-2 rounded-lg border disabled:opacity-50 hover:bg-slate-50"><ChevronRight size={18} /></button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
