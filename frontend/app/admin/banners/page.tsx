"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { ShieldAlert, Users, BookOpen, CreditCard, FileText, ClipboardList, Image, MessageSquare, DollarSign, Plus, Trash2, CheckCircle } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function AdminBanners() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("ADMIN");
  const [banners, setBanners] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ studentName: "", rollNumber: "", marks: "", totalMarks: "", imageUrl: "", sortOrder: "0" });
  const [msg, setMsg] = useState("");

  const fetchBanners = () => { api.get("/admin/banners").then(r => setBanners(r.data)).catch(() => {}); };
  useEffect(() => { if (ready) fetchBanners(); }, [ready]);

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
    await api.post("/admin/banners", { ...form, sortOrder: parseInt(form.sortOrder) });
    setMsg("Banner added!"); setShowAdd(false); setForm({ studentName: "", rollNumber: "", marks: "", totalMarks: "", imageUrl: "", sortOrder: "0" }); fetchBanners();
    setTimeout(() => setMsg(""), 3000);
  };

  const handleDelete = async (id: string) => { if (!confirm("Delete?")) return; await api.delete(`/admin/banners/${id}`); fetchBanners(); };

  const toggleActive = async (id: string, isActive: boolean) => { await api.put(`/admin/banners/${id}`, { isActive: !isActive }); fetchBanners(); };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar title="Admin Panel" subtitle="Control Room" menuItems={menuItems} accentColor="red" />
      <main className="flex-1 md:ml-64 p-8">
        <div className="flex justify-between items-center mb-8">
          <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-black text-slate-900">Banner Management</motion.h1>
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-5 py-2.5 bg-rose-700 text-white font-bold rounded-xl hover:bg-rose-800 transition shadow-md"><Plus size={18} /> Add Banner</button>
        </div>
        {msg && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-xl text-sm font-medium"><CheckCircle size={16} className="inline mr-2" />{msg}</div>}

        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white p-6 rounded-2xl border mb-6">
            <form onSubmit={handleAdd} className="grid grid-cols-3 gap-4">
              <input type="text" required placeholder="Student Name" value={form.studentName} onChange={e => setForm({...form, studentName: e.target.value})} className="px-4 py-3 border-2 rounded-xl focus:border-rose-500 outline-none" />
              <input type="text" required placeholder="Roll Number" value={form.rollNumber} onChange={e => setForm({...form, rollNumber: e.target.value})} className="px-4 py-3 border-2 rounded-xl focus:border-rose-500 outline-none" />
              <input type="text" required placeholder="Marks" value={form.marks} onChange={e => setForm({...form, marks: e.target.value})} className="px-4 py-3 border-2 rounded-xl focus:border-rose-500 outline-none" />
              <input type="text" required placeholder="Total Marks" value={form.totalMarks} onChange={e => setForm({...form, totalMarks: e.target.value})} className="px-4 py-3 border-2 rounded-xl focus:border-rose-500 outline-none" />
              <input type="url" required placeholder="Image URL" value={form.imageUrl} onChange={e => setForm({...form, imageUrl: e.target.value})} className="px-4 py-3 border-2 rounded-xl focus:border-rose-500 outline-none" />
              <input type="number" placeholder="Sort Order" value={form.sortOrder} onChange={e => setForm({...form, sortOrder: e.target.value})} className="px-4 py-3 border-2 rounded-xl focus:border-rose-500 outline-none" />
              <button type="submit" className="col-span-3 bg-rose-700 text-white font-bold py-3 rounded-xl hover:bg-rose-800">Add Banner</button>
            </form>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {banners.map(b => (
            <motion.div key={b.id} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className="bg-white rounded-2xl border overflow-hidden shadow-sm">
              <div className="h-48 bg-slate-200 overflow-hidden"><img src={b.imageUrl} alt={b.studentName} className="w-full h-full object-cover" loading="lazy" /></div>
              <div className="p-4">
                <h3 className="font-bold text-slate-800">{b.studentName}</h3>
                <p className="text-sm text-slate-500">Roll: {b.rollNumber} • {b.marks}/{b.totalMarks}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => toggleActive(b.id, b.isActive)} className={`px-3 py-1 rounded-lg text-xs font-bold ${b.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>{b.isActive ? "Active" : "Inactive"}</button>
                  <button onClick={() => handleDelete(b.id)} className="p-1 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        {banners.length === 0 && <p className="text-center text-slate-400 py-12">No banners added yet.</p>}
      </main>
    </div>
  );
}
