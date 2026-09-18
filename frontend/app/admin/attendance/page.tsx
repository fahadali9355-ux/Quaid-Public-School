"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { ShieldAlert, Users, BookOpen, CreditCard, FileText, ClipboardList, Image, MessageSquare, DollarSign, CheckCircle } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

const MONTHS = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function AdminAttendance() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("ADMIN");
  const [teachers, setTeachers] = useState<any[]>([]);
  const [payroll, setPayroll] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [tab, setTab] = useState<"attendance" | "payroll">("attendance");
  const [msg, setMsg] = useState("");

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      api.get(`/admin/attendance?month=${month}&year=${year}`),
      api.get(`/admin/payroll?month=${month}&year=${year}`)
    ]).then(([attRes, payRes]) => {
      setTeachers(attRes.data);
      setPayroll(payRes.data);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { if (ready) fetchData(); }, [ready, month, year]);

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

  const markAttendance = async (teacherId: string, date: string, status: string) => {
    await api.post("/admin/attendance", { teacherId, date, status });
    setMsg("Attendance marked!"); fetchData();
    setTimeout(() => setMsg(""), 2000);
  };

  const daysInMonth = new Date(year, month, 0).getDate();
  const today = new Date().getDate();

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar title="Admin Panel" subtitle="Control Room" menuItems={menuItems} accentColor="red" />
      <main className="flex-1 md:ml-64 p-8">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-black text-slate-900 mb-8">Attendance & Payroll</motion.h1>
        {msg && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-xl text-sm font-medium"><CheckCircle size={16} className="inline mr-2" />{msg}</div>}

        <div className="flex gap-4 mb-6 items-center flex-wrap">
          <select value={month} onChange={e => setMonth(parseInt(e.target.value))} className="px-4 py-2 border-2 rounded-xl bg-white font-medium">{MONTHS.slice(1).map((m,i) => <option key={i+1} value={i+1}>{m}</option>)}</select>
          <input type="number" value={year} onChange={e => setYear(parseInt(e.target.value))} className="w-24 px-4 py-2 border-2 rounded-xl bg-white font-medium" />
          <div className="flex bg-slate-200 p-1 rounded-xl">
            <button onClick={() => setTab("attendance")} className={`px-4 py-2 rounded-lg font-bold text-sm ${tab === "attendance" ? "bg-white shadow-sm" : ""}`}>Attendance</button>
            <button onClick={() => setTab("payroll")} className={`px-4 py-2 rounded-lg font-bold text-sm ${tab === "payroll" ? "bg-white shadow-sm" : ""}`}>Payroll</button>
          </div>
        </div>

        {tab === "attendance" ? (
          <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
            <div className="p-4 bg-slate-50 border-b"><h2 className="font-bold text-slate-800">Mark Daily Attendance — {MONTHS[month]} {year}</h2></div>
            <div className="p-6 space-y-4">
              {teachers.map(t => (
                <div key={t.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
                  <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center font-bold text-rose-700 text-sm">{t.name?.charAt(0)}</div>
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-800">{t.name}</h4>
                    <p className="text-xs text-slate-500">{t.subject}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => markAttendance(t.id, `${year}-${String(month).padStart(2,"0")}-${String(today).padStart(2,"0")}`, "PRESENT")} className="px-3 py-1.5 bg-green-100 text-green-700 font-bold rounded-lg text-xs hover:bg-green-200">Present</button>
                    <button onClick={() => markAttendance(t.id, `${year}-${String(month).padStart(2,"0")}-${String(today).padStart(2,"0")}`, "ABSENT")} className="px-3 py-1.5 bg-red-100 text-red-700 font-bold rounded-lg text-xs hover:bg-red-200">Absent</button>
                    <button onClick={() => markAttendance(t.id, `${year}-${String(month).padStart(2,"0")}-${String(today).padStart(2,"0")}`, "LEAVE")} className="px-3 py-1.5 bg-amber-100 text-amber-700 font-bold rounded-lg text-xs hover:bg-amber-200">Leave</button>
                  </div>
                </div>
              ))}
              {teachers.length === 0 && <p className="text-center text-slate-400 py-8">No teachers registered.</p>}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
            <div className="p-4 bg-slate-50 border-b"><h2 className="font-bold text-slate-800">Payroll Summary — {MONTHS[month]} {year}</h2></div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b"><tr>{["Teacher", "Subject", "Base Salary", "Absences", "Deduction", "Net Salary"].map(h => <th key={h} className="px-5 py-4 text-left text-xs font-bold text-slate-500 uppercase">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {payroll.map(p => (
                    <tr key={p.teacherId} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-bold text-slate-800">{p.name}</td>
                      <td className="px-5 py-4 text-slate-600">{p.subject}</td>
                      <td className="px-5 py-4">Rs. {p.baseSalary?.toLocaleString()}</td>
                      <td className="px-5 py-4"><span className={`px-2 py-1 rounded-full text-xs font-bold ${p.absences > 0 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>{p.absences} days</span></td>
                      <td className="px-5 py-4 text-red-600 font-bold">- Rs. {p.deduction?.toLocaleString()}</td>
                      <td className="px-5 py-4 font-black text-green-700 text-lg">Rs. {p.netSalary?.toLocaleString()}</td>
                    </tr>
                  ))}
                  {payroll.length === 0 && <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">No payroll data.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
