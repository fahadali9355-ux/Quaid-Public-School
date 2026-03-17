"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { ShieldAlert, Users, BookOpen, CreditCard, FileText, ClipboardList, Image, MessageSquare, DollarSign, Plus, Trash2, CheckCircle } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function AdminGallery() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("ADMIN");
  const [images, setImages] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: "", imageUrl: "" });
  const [msg, setMsg] = useState("");

  const fetchGallery = () => {
    api.get("/admin/gallery").then(r => setImages(r.data)).catch(() => {});
  };

  useEffect(() => { if (ready) fetchGallery(); }, [ready]);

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
    await api.post("/admin/gallery", form);
    setMsg("Image added!");
    setShowAdd(false);
    setForm({ title: "", imageUrl: "" });
    fetchGallery();
    setTimeout(() => setMsg(""), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this image?")) return;
    await api.delete(`/admin/gallery/${id}`);
    fetchGallery();
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar title="Admin Panel" subtitle="Control Room" menuItems={menuItems} accentColor="red" />
      <main className="flex-1 md:ml-64 p-8">
        <div className="flex justify-between items-center mb-8">
          <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-black text-slate-900">Gallery Management</motion.h1>
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-5 py-2.5 bg-rose-700 text-white font-bold rounded-xl hover:bg-rose-800 transition shadow-md">
            <Plus size={18} /> Add Image
          </button>
        </div>

        {msg && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-xl text-sm"><CheckCircle size={16} className="inline mr-2" />{msg}</div>}

        {showAdd && (
          <div className="bg-white p-6 rounded-2xl border mb-6">
            <form onSubmit={handleAdd} className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="text-sm font-bold text-slate-700 mb-1 block">Title</label>
                <input type="text" placeholder="Image title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-4 py-3 border-2 rounded-xl focus:border-rose-500 outline-none" />
              </div>
              <div className="flex-1">
                <label className="text-sm font-bold text-slate-700 mb-1 block">Image URL</label>
                <input type="url" required placeholder="https://..." value={form.imageUrl} onChange={e => setForm({...form, imageUrl: e.target.value})} className="w-full px-4 py-3 border-2 rounded-xl focus:border-rose-500 outline-none" />
              </div>
              <button type="submit" className="px-6 py-3 bg-rose-700 text-white font-bold rounded-xl hover:bg-rose-800">Add</button>
            </form>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map(img => (
            <div key={img.id} className="relative group rounded-2xl overflow-hidden bg-white border shadow-sm">
              <div className="aspect-square">
                <img src={img.imageUrl} alt={img.title || "Gallery"} className="w-full h-full object-cover" loading="lazy" />
              </div>
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition flex items-center justify-center">
                <button onClick={() => handleDelete(img.id)} className="opacity-0 group-hover:opacity-100 transition p-3 bg-red-600 text-white rounded-full hover:bg-red-700">
                  <Trash2 size={18} />
                </button>
              </div>
              {img.title && <div className="p-3 text-sm font-medium text-slate-700">{img.title}</div>}
            </div>
          ))}
        </div>
        {images.length === 0 && <p className="text-center text-slate-400 py-12">No gallery images yet.</p>}
      </main>
    </div>
  );
}
