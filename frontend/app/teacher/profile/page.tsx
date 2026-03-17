"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { LayoutDashboard, Upload, Users, User as UserIcon, Mail, Phone, BookOpen, Award } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function TeacherProfile() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("TEACHER");
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => { if (ready) api.get("/teacher/profile").then(r => setProfile(r.data)).catch(() => {}); }, [ready]);

  if (!ready) return null;

  const menuItems = [
    { href: "/teacher", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { href: "/teacher/results", label: "Upload Results", icon: <Upload size={20} /> },
    { href: "/teacher/students", label: "My Students", icon: <Users size={20} /> },
    { href: "/teacher/profile", label: "Profile", icon: <UserIcon size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar title="QPS Portal" subtitle="Teacher" menuItems={menuItems} />
      <main className="flex-1 md:ml-64 p-8">
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-extrabold text-slate-900 mb-8">My Profile</motion.h1>
        {profile ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 max-w-2xl">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-rose-100 to-rose-200 rounded-2xl flex items-center justify-center text-3xl font-black text-rose-700">{profile.name?.charAt(0)}</div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{profile.name}</h2>
                <p className="text-rose-600 font-bold uppercase tracking-wider text-sm">Teacher</p>
              </div>
            </div>
            <div className="space-y-4">
              {[
                { icon: <Mail size={18} />, label: "Email", value: profile.user?.email },
                { icon: <BookOpen size={18} />, label: "Subject", value: profile.subject || "—" },
                { icon: <Award size={18} />, label: "Qualification", value: profile.qualification || "—" },
                { icon: <Users size={18} />, label: "Assigned Class", value: profile.assignedClass || "Not Assigned" },
                { icon: <Phone size={18} />, label: "Phone", value: profile.phone || "—" },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                  <div className="text-rose-600">{item.icon}</div>
                  <div><p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{item.label}</p><p className="text-slate-800 font-medium">{item.value}</p></div>
                </div>
              ))}
            </div>
          </motion.div>
        ) : <div className="text-slate-400">Loading profile...</div>}
      </main>
    </div>
  );
}
