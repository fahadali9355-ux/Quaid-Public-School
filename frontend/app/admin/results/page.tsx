"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { ShieldAlert, Users, BookOpen, CreditCard, FileText, ClipboardList, Image, MessageSquare, DollarSign, CheckCircle, X, ChevronLeft, ChevronRight } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

export default function AdminResults() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("ADMIN");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1); const [totalPages, setTotalPages] = useState(1);
  const [msg, setMsg] = useState("");

  const fetchResults = () => {
    setLoading(true);
    api.get(`/admin/results/pending?page=${page}&limit=10`).then(r => { 
      setResults(r.data.results); 
      setTotalPages(r.data.totalPages); 
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { if (ready) fetchResults(); }, [ready, page]);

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
    try {
      await api.patch(`/admin/results/approve/${id}`); 
      setMsg("Result published!"); 
      fetchResults(); 
    } catch (err) { setMsg("Error publishing result"); }
    setTimeout(() => setMsg(""), 3000); 
  };
  
  const handleReject = async (id: string) => { 
    try {
      await api.patch(`/admin/results/reject/${id}`); 
      setMsg("Result rejected."); 
      fetchResults(); 
    } catch (err) { setMsg("Error rejecting result"); }
    setTimeout(() => setMsg(""), 3000); 
  };

  const handleApproveAll = async () => {
    if (!confirm("Are you sure you want to approve and publish all pending results?")) return;
    try {
      await api.patch('/admin/results/approve-all');
      setMsg("All results published!");
      fetchResults();
    } catch (err) { setMsg("Error approving results"); }
    setTimeout(() => setMsg(""), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar title="Admin Panel" subtitle="Control Room" menuItems={menuItems} accentColor="red" />
      <main className="flex-1 md:ml-64 p-8">
        <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
          <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-black text-slate-900">Result Approval</motion.h1>
          {results.length > 0 && (
            <button
              onClick={handleApproveAll}
              className="flex items-center gap-2 px-5 py-2.5 bg-green-700 text-white font-bold rounded-xl hover:bg-green-800 transition shadow-md"
            >
              <CheckCircle size={18} /> Approve All
            </button>
          )}
        </div>
        {msg && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-xl text-sm font-medium flex items-center gap-2"><CheckCircle size={16} /> {msg}</div>}

        <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b"><tr>{["Student", "Class", "Subject", "Exam", "Marks", "Grade", "Teacher", "Actions"].map(h => <th key={h} className="px-5 py-4 text-left text-xs font-bold text-slate-500 uppercase">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-28"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-24"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-12"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-24"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
                    </tr>
                  ))
                ) : (
                  results.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-bold text-slate-800">{r.student?.name}</td>
                      <td className="px-5 py-4 text-slate-600">{r.student?.className}</td>
                      <td className="px-5 py-4 text-slate-600">{r.subject}</td>
                      <td className="px-5 py-4 text-slate-600">{r.examType}</td>
                      <td className="px-5 py-4 font-bold">{r.marks}/{r.totalMarks}</td>
                      <td className="px-5 py-4"><span className="px-2 py-1 bg-slate-100 rounded-full text-xs font-bold">{r.grade}</span></td>
                      <td className="px-5 py-4 text-slate-600">{r.teacher?.name}</td>
                      <td className="px-5 py-4 flex gap-2">
                        <button onClick={() => handleApprove(r.id)} className="px-3 py-1.5 bg-green-100 text-green-700 font-bold rounded-lg text-sm hover:bg-green-200"><CheckCircle size={14} className="inline mr-1" />Publish</button>
                        <button onClick={() => handleReject(r.id)} className="px-3 py-1.5 bg-red-100 text-red-700 font-bold rounded-lg text-sm hover:bg-red-200"><X size={14} className="inline mr-1" />Reject</button>
                      </td>
                    </tr>
                  ))
                )}
                {!loading && results.length === 0 && <tr><td colSpan={8} className="px-6 py-12 text-center text-slate-400">No pending results to review.</td></tr>}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="p-4 border-t flex items-center justify-between">
              <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-2 rounded-lg border disabled:opacity-50"><ChevronLeft size={18} /></button>
                <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="p-2 rounded-lg border disabled:opacity-50"><ChevronRight size={18} /></button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
