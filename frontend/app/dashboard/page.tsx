"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { LayoutDashboard, FileText, CreditCard, User as UserIcon, Bell } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function StudentDashboard() {
  const router = useRouter();
  const { ready, user } = useAuthGuard();
  const [stats, setStats] = useState<any>(null);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    if (!ready) return;
    api.get("/student/profile").then(r => setStats(r.data)).catch(() => {});
    // Announcements are optional — model exists but no public route yet
    api.get("/public/banners").then(() => {}).catch(() => {});
  }, [ready]);

  if (!ready) return null;

  const menuItems = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { href: "/dashboard/results", label: "My Results", icon: <FileText size={20} /> },
    { href: "/dashboard/fees", label: "Fee Status", icon: <CreditCard size={20} /> },
    { href: "/dashboard/profile", label: "Profile", icon: <UserIcon size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar title="QPS Portal" subtitle="Student" menuItems={menuItems} accentColor="rose" />
      <main className="flex-1 md:ml-64 p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-extrabold text-slate-900">Welcome back, {user?.name}! 👋</motion.h1>
            <p className="text-slate-500 font-medium mt-1">Here&apos;s what&apos;s happening with your studies.</p>
          </div>
          <button className="p-3 bg-white border border-slate-200 rounded-full text-slate-500 hover:text-rose-600 transition-colors shadow-sm relative">
            <Bell size={20} /><span className="absolute top-0 right-0 h-3 w-3 bg-red-500 border-2 border-white rounded-full" />
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-start gap-4">
            <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl"><UserIcon size={28} /></div>
            <div>
              <p className="text-sm text-slate-500 font-bold uppercase tracking-wider mb-1">Class</p>
              <h3 className="text-2xl font-black text-slate-800">{stats?.className || "—"}</h3>
              <p className="text-sm text-slate-400 mt-1">Roll No: {stats?.rollNo || "Not Assigned"}</p>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-start gap-4 cursor-pointer hover:shadow-md transition" onClick={() => router.push("/dashboard/results")}>
            <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl"><FileText size={28} /></div>
            <div>
              <p className="text-sm text-slate-500 font-bold uppercase tracking-wider mb-1">Results</p>
              <h3 className="text-2xl font-black text-slate-800">View →</h3>
              <p className="text-sm text-slate-400 mt-1">Check published results</p>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-start gap-4 cursor-pointer hover:shadow-md transition" onClick={() => router.push("/dashboard/fees")}>
            <div className="p-4 bg-red-50 text-red-600 rounded-2xl"><CreditCard size={28} /></div>
            <div>
              <p className="text-sm text-slate-500 font-bold uppercase tracking-wider mb-1">Fee Status</p>
              <h3 className="text-2xl font-black text-slate-800">View →</h3>
              <p className="text-sm text-red-500 font-medium mt-1">Check payment status</p>
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
          <h2 className="text-xl font-bold text-slate-800 mb-6">Recent Announcements</h2>
          <div className="space-y-4">
            {announcements.length > 0 ? announcements.map(a => (
              <div key={a.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
                <span className="text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-full uppercase tracking-wider">{a.category}</span>
                <h4 className="text-slate-800 font-bold mt-3">{a.title}</h4>
                <p className="text-slate-500 text-sm mt-1">{a.content}</p>
              </div>
            )) : <p className="text-slate-400">No announcements yet.</p>}
          </div>
        </motion.div>
      </main>
    </div>
  );
}