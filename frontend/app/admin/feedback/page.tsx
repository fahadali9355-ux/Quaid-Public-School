"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { ShieldAlert, Users, BookOpen, CreditCard, FileText, ClipboardList, Image, MessageSquare, DollarSign, CheckCircle, Trash2, Star } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function AdminFeedback() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("ADMIN");
  const [feedback, setFeedback] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  const fetchFeedback = () => {
    api.get("/admin/feedback").then(r => setFeedback(r.data)).catch(() => {});
  };

  useEffect(() => { if (ready) fetchFeedback(); }, [ready]);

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

  const handleApprove = async (id: string) => {
    await api.patch(`/admin/feedback/approve/${id}`);
    setMsg("Approved!"); fetchFeedback();
    setTimeout(() => setMsg(""), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete?")) return;
    await api.delete(`/admin/feedback/${id}`);
    fetchFeedback();
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar title="Admin Panel" subtitle="Control Room" menuItems={menuItems} accentColor="red" />
      <main className="flex-1 md:ml-64 p-8">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-black text-slate-900 mb-8">Feedback Management</motion.h1>
        {msg && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-xl text-sm">{msg}</div>}
        <div className="space-y-4">
          {feedback.map(f => (
            <div key={f.id} className="bg-white p-6 rounded-2xl border flex justify-between shadow-sm">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-bold text-slate-800">{f.name}</h3>
                  <div className="flex gap-0.5">{Array.from({length: f.rating}).map((_,i) => <Star key={i} size={14} className="text-amber-400 fill-amber-400" />)}</div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${f.approved ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>{f.approved ? "Approved" : "Pending"}</span>
                </div>
                <p className="text-slate-600 text-sm">{f.message}</p>
              </div>
              <div className="flex gap-2 ml-4 flex-shrink-0">
                {!f.approved && <button onClick={() => handleApprove(f.id)} className="px-3 py-1.5 bg-green-100 text-green-700 font-bold rounded-lg text-xs">Approve</button>}
                <button onClick={() => handleDelete(f.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
          {feedback.length === 0 && <p className="text-center text-slate-400 py-12">No feedback yet.</p>}
        </div>
      </main>
    </div>
  );
}
