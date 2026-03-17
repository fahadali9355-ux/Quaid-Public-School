"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { User, Mail, Phone, MapPin, GraduationCap, LayoutDashboard, FileText, CreditCard, User as UserIcon } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function StudentProfile() {
  const router = useRouter();
  const { ready } = useAuthGuard();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => { if (ready) api.get("/student/profile").then(r => setProfile(r.data)).catch(() => {}); }, [ready]);

  if (!ready) return null;

  const menuItems = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { href: "/dashboard/results", label: "My Results", icon: <FileText size={20} /> },
    { href: "/dashboard/fees", label: "Fee Status", icon: <CreditCard size={20} /> },
    { href: "/dashboard/profile", label: "Profile", icon: <UserIcon size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar title="QPS Portal" subtitle="Student" menuItems={menuItems} />
      <main className="flex-1 md:ml-64 p-8">
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-extrabold text-slate-900 mb-8">My Profile</motion.h1>

        {profile ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 max-w-2xl">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-rose-100 to-rose-200 rounded-2xl flex items-center justify-center text-3xl font-black text-rose-700">
                {profile.name?.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{profile.name}</h2>
                <p className="text-rose-600 font-bold uppercase tracking-wider text-sm">Student</p>
              </div>
            </div>
            <div className="space-y-4">
              {[
                { icon: <Mail size={18} />, label: "Email", value: profile.user?.email },
                { icon: <GraduationCap size={18} />, label: "Class", value: profile.className || "Not Assigned" },
                { icon: <User size={18} />, label: "Roll Number", value: profile.rollNo || "Not Assigned" },
                { icon: <Phone size={18} />, label: "Phone", value: profile.phone || "—" },
                { icon: <MapPin size={18} />, label: "Address", value: profile.address || "—" },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                  <div className="text-rose-600">{item.icon}</div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{item.label}</p>
                    <p className="text-slate-800 font-medium">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <div className="text-slate-400">Loading profile...</div>
        )}
      </main>
    </div>
  );
}
