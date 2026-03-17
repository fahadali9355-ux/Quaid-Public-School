"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { LayoutDashboard, FileText, Users, User as UserIcon, Upload } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function TeacherDashboard() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("TEACHER");
  const [profile, setProfile] = useState<any>(null);
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    if (!ready) return;
    api.get("/teacher/profile").then(r => setProfile(r.data)).catch(() => {});
    api.get("/teacher/results").then(r => setResults(r.data)).catch(() => {});
  }, [ready]);

  if (!ready) return null;

  const menuItems = [
    { href: "/teacher", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { href: "/teacher/results", label: "Upload Results", icon: <Upload size={20} /> },
    { href: "/teacher/students", label: "My Students", icon: <Users size={20} /> },
    { href: "/teacher/profile", label: "Profile", icon: <UserIcon size={20} /> },
  ];

  const pending = results.filter(r => r.status === "PENDING").length;
  const published = results.filter(r => r.status === "PUBLISHED").length;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar title="QPS Portal" subtitle="Teacher" menuItems={menuItems} accentColor="rose" />
      <main className="flex-1 md:ml-64 p-8">
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-extrabold text-slate-900 mb-2">Welcome, {profile?.name || user?.name}! 📚</motion.h1>
        <p className="text-slate-500 font-medium mb-10">Manage your classes and student results.</p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          {[
            { label: "Subject", value: profile?.subject || "—", color: "rose" },
            { label: "Assigned Class", value: profile?.assignedClass || "—", color: "blue" },
            { label: "Pending Results", value: pending, color: "amber" },
            { label: "Published Results", value: published, color: "green" },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <p className="text-sm text-slate-500 font-bold uppercase tracking-wider mb-1">{s.label}</p>
              <h3 className="text-2xl font-black text-slate-800">{s.value}</h3>
            </motion.div>
          ))}
        </div>

        {/* Recent Results */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <h2 className="text-xl font-bold text-slate-800">Recent Submissions</h2>
            <button onClick={() => router.push("/teacher/results")} className="text-rose-600 font-bold text-sm hover:underline">Upload New →</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50/50"><tr>{["Student", "Subject", "Marks", "Grade", "Status"].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {results.slice(0, 10).map(r => (
                  <tr key={r.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-medium text-slate-800">{r.student?.name}</td>
                    <td className="px-6 py-4 text-slate-600">{r.subject}</td>
                    <td className="px-6 py-4 font-bold">{r.marks}/{r.totalMarks}</td>
                    <td className="px-6 py-4"><span className="px-2 py-1 rounded-full text-xs font-bold bg-slate-100">{r.grade}</span></td>
                    <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-bold ${r.status === "PUBLISHED" ? "bg-green-50 text-green-600" : r.status === "PENDING" ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-600"}`}>{r.status}</span></td>
                  </tr>
                ))}
                {results.length === 0 && <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">No results submitted yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
