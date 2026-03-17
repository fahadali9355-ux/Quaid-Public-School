"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { LayoutDashboard, FileText, CreditCard, User as UserIcon, Download, CheckCircle, Clock } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

interface Result {
  id: string; subject: string; examType: string; marks: number;
  totalMarks: number; grade: string; status: string;
  teacher: { name: string; subject: string };
}

export default function StudentResults() {
  const router = useRouter();
  const { ready } = useAuthGuard();
  const [results, setResults] = useState<Result[]>([]);

  useEffect(() => { if (ready) api.get("/student/results").then(r => setResults(r.data)).catch(() => {}); }, [ready]);

  if (!ready) return null;

  const menuItems = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { href: "/dashboard/results", label: "My Results", icon: <FileText size={20} /> },
    { href: "/dashboard/fees", label: "Fee Status", icon: <CreditCard size={20} /> },
    { href: "/dashboard/profile", label: "Profile", icon: <UserIcon size={20} /> },
  ];

  const gradeColor = (g: string) => {
    if (g === "A+" || g === "A") return "text-green-600 bg-green-50";
    if (g === "B") return "text-blue-600 bg-blue-50";
    if (g === "C") return "text-amber-600 bg-amber-50";
    return "text-red-600 bg-red-50";
  };

  const downloadPDF = () => {
    // Generate a simple printable result card
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>Result Card - Quaid Public School</title><style>
      body{font-family:Arial;padding:40px;} table{width:100%;border-collapse:collapse;margin-top:20px;}
      th,td{border:1px solid #ddd;padding:12px;text-align:left;} th{background:#0d9488;color:white;}
      h1{color:#0d9488;} .header{text-align:center;margin-bottom:30px;}
    </style></head><body>
    <div class="header"><h1>Quaid Public School</h1><p>Official Result Card</p></div>
    <table><tr><th>Subject</th><th>Exam</th><th>Marks</th><th>Total</th><th>Grade</th><th>Teacher</th></tr>
    ${results.map(r => `<tr><td>${r.subject}</td><td>${r.examType}</td><td>${r.marks}</td><td>${r.totalMarks}</td><td>${r.grade}</td><td>${r.teacher?.name || "—"}</td></tr>`).join("")}
    </table></body></html>`);
    w.document.close();
    w.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar title="QPS Portal" subtitle="Student" menuItems={menuItems} />
      <main className="flex-1 md:ml-64 p-8">
        <div className="flex justify-between items-center mb-8">
          <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-extrabold text-slate-900">My Results</motion.h1>
          {results.length > 0 && (
            <button onClick={downloadPDF} className="flex items-center gap-2 px-5 py-2.5 bg-rose-700 text-white font-bold rounded-xl hover:bg-rose-800 transition shadow-md">
              <Download size={18} /> Download PDF
            </button>
          )}
        </div>

        {results.length > 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    {["Subject", "Exam", "Marks", "Grade", "Teacher", "Status"].map(h => (
                      <th key={h} className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4 font-bold text-slate-800">{r.subject}</td>
                      <td className="px-6 py-4 text-slate-600">{r.examType}</td>
                      <td className="px-6 py-4 font-bold text-slate-800">{r.marks} / {r.totalMarks}</td>
                      <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-bold ${gradeColor(r.grade)}`}>{r.grade}</span></td>
                      <td className="px-6 py-4 text-slate-600">{r.teacher?.name || "—"}</td>
                      <td className="px-6 py-4"><span className="flex items-center gap-1 text-green-600 text-sm font-bold"><CheckCircle size={14} /> Published</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          <div className="text-center py-20 text-slate-400">
            <FileText size={48} className="mx-auto mb-4 text-slate-300" />
            <p className="text-lg font-medium">No published results yet.</p>
          </div>
        )}
      </main>
    </div>
  );
}
