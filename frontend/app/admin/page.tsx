"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import {
  ShieldAlert, Users, BookOpen, UserCheck, CreditCard, FileText,
  ClipboardList, Image, MessageSquare, Megaphone, Mail, DollarSign,
  Shield, ChevronRight
} from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";
import Link from "next/link";

export default function AdminDashboard() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("ADMIN");
  const [stats, setStats] = useState<any>({});
  const [pendingTeachers, setPendingTeachers] = useState<any[]>([]);

  useEffect(() => {
    if (!ready) return;
    api.get("/admin/stats").then(r => setStats(r.data)).catch(() => {});
    api.get("/admin/pending-teachers").then(r => setPendingTeachers(r.data)).catch(() => {});
  }, [ready]);

  if (!ready) return null;

  const handleApprove = async (userId: string) => {
    await api.patch(`/admin/teachers/approve/${userId}`);
    setPendingTeachers(prev => prev.filter(t => t.user?.id !== userId));
    setStats((s: any) => ({ ...s, pendingApprovals: Math.max(0, (s.pendingApprovals || 1) - 1) }));
  };

  const handleReject = async (userId: string) => {
    await api.patch(`/admin/teachers/reject/${userId}`);
    setPendingTeachers(prev => prev.filter(t => t.user?.id !== userId));
    setStats((s: any) => ({ ...s, pendingApprovals: Math.max(0, (s.pendingApprovals || 1) - 1) }));
  };

  const menuItems = [
    { href: "/admin", label: "Overview", icon: <ShieldAlert size={20} /> },
    { href: "/admin/teachers", label: "Teachers", icon: <BookOpen size={20} />, badge: stats.pendingApprovals },
    { href: "/admin/students", label: "Students", icon: <Users size={20} /> },
    { href: "/admin/fees", label: "Fees", icon: <CreditCard size={20} /> },
    { href: "/admin/results", label: "Results", icon: <FileText size={20} /> },
    { href: "/admin/attendance", label: "Attendance", icon: <ClipboardList size={20} /> },
    { href: "/admin/vouchers", label: "Vouchers", icon: <DollarSign size={20} /> },
    { href: "/admin/banners", label: "Banners", icon: <Image size={20} /> },
    { href: "/admin/feedback", label: "Feedback", icon: <MessageSquare size={20} /> },
    { href: "/admin/gallery", label: "Gallery", icon: <Image size={20} /> },
  ];

  const statCards = [
    { label: "Total Students", value: stats.students || 0, icon: <Users size={24} />, color: "rose", href: "/admin/students" },
    { label: "Total Teachers", value: stats.teachers || 0, icon: <BookOpen size={24} />, color: "blue", href: "/admin/teachers" },
    { label: "Pending Approvals", value: stats.pendingApprovals || 0, icon: <UserCheck size={24} />, color: "red", href: "/admin/teachers" },
    { label: "Fee Defaulters", value: stats.defaulters || 0, icon: <CreditCard size={24} />, color: "amber", href: "/admin/fees" },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar title="Admin Panel" subtitle="Control Room" menuItems={menuItems} accentColor="red" />
      <main className="flex-1 md:ml-64 p-8">
        <header className="mb-10">
          <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-black text-slate-900">School Overview 🏫</motion.h1>
          <p className="text-slate-500 font-medium mt-1">Manage all operations of Quaid Public School.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          {statCards.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} onClick={() => router.push(s.href)} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 cursor-pointer hover:shadow-md transition">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-500 font-bold uppercase tracking-wider mb-1">{s.label}</p>
                  <h3 className={`text-3xl font-black ${s.color === "red" ? "text-red-600" : s.color === "amber" ? "text-amber-600" : "text-slate-800"}`}>{s.value}</h3>
                </div>
                <div className={`p-3 rounded-xl ${s.color === "rose" ? "bg-rose-50 text-rose-600" : s.color === "blue" ? "bg-blue-50 text-blue-600" : s.color === "red" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"}`}>{s.icon}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Pending Approvals */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <h2 className="text-xl font-bold text-slate-800">Pending Teacher Approvals</h2>
            <Link href="/admin/teachers" className="text-sm text-red-600 font-bold hover:underline">View All →</Link>
          </div>
          <div className="p-6 space-y-4">
            {pendingTeachers.length > 0 ? pendingTeachers.map(t => (
              <div key={t.id} className="flex items-center justify-between p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-500">{t.name?.split(" ").map((w:string) => w[0]).join("")}</div>
                  <div>
                    <h4 className="font-bold text-slate-800">{t.name}</h4>
                    <p className="text-sm text-slate-500">{t.user?.email} • {t.subject}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleApprove(t.user?.id)} className="px-4 py-2 bg-green-100 text-green-700 font-bold rounded-lg hover:bg-green-200 transition">Approve</button>
                  <button onClick={() => handleReject(t.user?.id)} className="px-4 py-2 bg-red-100 text-red-700 font-bold rounded-lg hover:bg-red-200 transition">Reject</button>
                </div>
              </div>
            )) : (
              <p className="text-slate-400 text-center py-8">No pending approvals.</p>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}