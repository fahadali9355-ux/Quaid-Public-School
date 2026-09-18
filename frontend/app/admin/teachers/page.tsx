"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { useDebounce } from "@/hooks/useDebounce";
import { motion } from "framer-motion";
import { ShieldAlert, Users, BookOpen, UserCheck, CreditCard, FileText, ClipboardList, Image, MessageSquare, DollarSign, Search, ChevronLeft, ChevronRight, Trash2, Edit, Plus, X, CheckCircle } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function AdminTeachers() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("ADMIN");
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", subject: "", qualification: "", phone: "", assignedClass: "", salary: "" });
  const [msg, setMsg] = useState("");

  const fetchTeachers = () => {
    setLoading(true);
    api.get(`/admin/teachers?page=${page}&limit=10&search=${debouncedSearch}`).then(r => {
      setTeachers(r.data.teachers); setTotal(r.data.total); setTotalPages(r.data.totalPages);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { if (ready) fetchTeachers(); }, [ready, page, debouncedSearch]);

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

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this teacher?")) return;
    try { await api.delete(`/admin/teachers/${id}`); setMsg("Teacher deleted!"); fetchTeachers(); } catch (err: any) { setMsg(err.response?.data?.message || "Error"); }
    setTimeout(() => setMsg(""), 3000);
  };

  const handleApprove = async (userId: string) => {
    try { await api.post(`/admin/teachers/${userId}/approve`); setMsg("Teacher approved!"); fetchTeachers(); } catch (err: any) { setMsg(err.response?.data?.message || "Error"); }
    setTimeout(() => setMsg(""), 3000);
  };

  const startEdit = (t: any) => {
    setEditId(t.id);
    setEditForm({ name: t.name, subject: t.subject || "", qualification: t.qualification || "", phone: t.phone || "", assignedClass: t.assignedClass || "", salary: t.salary?.toString() || "0" });
  };

  const handleUpdate = async (id: string) => {
    try { await api.put(`/admin/teachers/${id}`, editForm); setMsg("Teacher updated!"); setEditId(null); fetchTeachers(); } catch (err: any) { setMsg(err.response?.data?.message || "Error"); }
    setTimeout(() => setMsg(""), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar title="Admin Panel" subtitle="Control Room" menuItems={menuItems} accentColor="red" />
      <main className="flex-1 md:ml-64 p-8">
        <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
          <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-black text-slate-900">Teacher Directory ({total})</motion.h1>
        </div>

        {msg && <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-2xl border border-green-200 text-sm font-medium flex items-center gap-2"><CheckCircle size={18} /> {msg}</div>}

        <div className="mb-6 relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input type="text" placeholder="Search teachers..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none bg-white font-medium" />
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100"><tr>{["Name", "Email", "Subject", "Class", "Salary", "Status", "Actions"].map(h => <th key={h} className="px-5 py-4 text-left text-xs font-bold text-slate-500 uppercase">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-32"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-40"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
                    </tr>
                  ))
                ) : (
                  teachers.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50 transition">
                      {editId === t.id ? (
                        <>
                          <td className="px-5 py-3"><input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className="w-full px-2 py-1 border rounded-lg text-sm" /></td>
                          <td className="px-5 py-3 text-slate-500 text-sm">{t.user?.email}</td>
                          <td className="px-5 py-3"><input value={editForm.subject} onChange={e => setEditForm({...editForm, subject: e.target.value})} className="w-full px-2 py-1 border rounded-lg text-sm" /></td>
                          <td className="px-5 py-3"><input value={editForm.assignedClass} onChange={e => setEditForm({...editForm, assignedClass: e.target.value})} className="w-full px-2 py-1 border rounded-lg text-sm" /></td>
                          <td className="px-5 py-3"><input type="number" value={editForm.salary} onChange={e => setEditForm({...editForm, salary: e.target.value})} className="w-20 px-2 py-1 border rounded-lg text-sm" /></td>
                          <td className="px-5 py-3"><span className={`px-2 py-1 rounded-full text-xs font-bold ${t.user?.status === "APPROVED" ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>{t.user?.status}</span></td>
                          <td className="px-5 py-3 flex gap-1"><button onClick={() => handleUpdate(t.id)} className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold">Save</button><button onClick={() => setEditId(null)} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold">Cancel</button></td>
                        </>
                      ) : (
                        <>
                          <td className="px-5 py-4 font-bold text-slate-800">{t.name}</td>
                          <td className="px-5 py-4 text-slate-500 text-sm">{t.user?.email}</td>
                          <td className="px-5 py-4 text-slate-600">{t.subject || "—"}</td>
                          <td className="px-5 py-4 text-slate-600">{t.assignedClass || "—"}</td>
                          <td className="px-5 py-4 text-slate-600">Rs. {(t.salary || 0).toLocaleString()}</td>
                          <td className="px-5 py-4">
                            {t.user?.status === "PENDING" ? (
                              <button onClick={() => handleApprove(t.user?.id)} className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold hover:bg-amber-200">Approve</button>
                            ) : (
                              <span className="px-2 py-1 rounded-full text-xs font-bold bg-green-50 text-green-600">{t.user?.status}</span>
                            )}
                          </td>
                          <td className="px-5 py-4 flex gap-1">
                            <button onClick={() => startEdit(t)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={16} /></button>
                            <button onClick={() => handleDelete(t.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))
                )}
                {!loading && teachers.length === 0 && <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">No teachers found.</td></tr>}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between">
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
