"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { ShieldAlert, Users, BookOpen, CreditCard, FileText, ClipboardList, Image, MessageSquare, DollarSign, ChevronLeft, ChevronRight, CheckCircle, Edit } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

const MONTHS = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function AdminFees() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("ADMIN");
  const [fees, setFees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1); const [totalPages, setTotalPages] = useState(1);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [statusFilter, setStatusFilter] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ paidAmount: "", status: "", totalFee: "" });
  const [msg, setMsg] = useState("");
  const [genForm, setGenForm] = useState({ month: (new Date().getMonth() + 1).toString(), year: new Date().getFullYear().toString(), totalFee: "" });

  const fetchFees = () => {
    setLoading(true);
    api.get(`/admin/fees?page=${page}&limit=10&month=${month}&year=${year}${statusFilter ? `&status=${statusFilter}` : ""}`).then(r => {
      setFees(r.data.fees); setTotalPages(r.data.totalPages);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { if (ready) fetchFees(); }, [ready, page, month, year, statusFilter]);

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

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/admin/fees/generate", genForm);
      setMsg(res.data.message);
      fetchFees();
    } catch (err: any) { setMsg("Error generating fees"); }
    setTimeout(() => setMsg(""), 4000);
  };

  const handleUpdate = async (id: string) => {
    try {
      await api.put(`/admin/fees/${id}`, editForm);
      setEditId(null);
      setMsg("Fee updated!");
      fetchFees();
    } catch (err) { setMsg("Error updating fee"); }
    setTimeout(() => setMsg(""), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar title="Admin Panel" subtitle="Control Room" menuItems={menuItems} accentColor="red" />
      <main className="flex-1 md:ml-64 p-8">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-black text-slate-900 mb-8">Fee Management</motion.h1>
        {msg && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-xl text-sm font-medium flex items-center gap-2"><CheckCircle size={16} /> {msg}</div>}

        {/* Generate fees for all */}
        <div className="bg-white p-6 rounded-2xl border mb-6">
          <h3 className="font-bold text-slate-800 mb-3">Generate Fee Records</h3>
          <form onSubmit={handleGenerate} className="flex gap-4 items-end flex-wrap">
            <div><label className="text-xs font-bold text-slate-500 block mb-1">Month</label><select value={genForm.month} onChange={e => setGenForm({...genForm, month: e.target.value})} className="px-4 py-2 border-2 rounded-xl">{MONTHS.slice(1).map((m,i) => <option key={i+1} value={i+1}>{m}</option>)}</select></div>
            <div><label className="text-xs font-bold text-slate-500 block mb-1">Year</label><input type="number" value={genForm.year} onChange={e => setGenForm({...genForm, year: e.target.value})} className="w-24 px-4 py-2 border-2 rounded-xl" /></div>
            <div><label className="text-xs font-bold text-slate-500 block mb-1">Fee Amount</label><input type="number" required placeholder="5000" value={genForm.totalFee} onChange={e => setGenForm({...genForm, totalFee: e.target.value})} className="w-32 px-4 py-2 border-2 rounded-xl" /></div>
            <button type="submit" className="px-6 py-2 bg-rose-700 text-white font-bold rounded-xl hover:bg-rose-800 transition shadow-md">Generate for All Students</button>
          </form>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <select value={month} onChange={e => { setMonth(parseInt(e.target.value)); setPage(1); }} className="px-4 py-2 border-2 rounded-xl bg-white font-medium">{MONTHS.slice(1).map((m,i) => <option key={i+1} value={i+1}>{m}</option>)}</select>
          <input type="number" value={year} onChange={e => { setYear(parseInt(e.target.value)); setPage(1); }} className="w-24 px-4 py-2 border-2 rounded-xl bg-white font-medium" />
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="px-4 py-2 border-2 rounded-xl bg-white font-medium">
            <option value="">All Status</option><option value="PAID">Paid</option><option value="UNPAID">Unpaid</option><option value="PARTIAL">Partial</option>
          </select>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b"><tr>{["Student", "Class", "Total Fee", "Paid", "Status", "Actions"].map(h => <th key={h} className="px-5 py-4 text-left text-xs font-bold text-slate-500 uppercase">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-32"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-24"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-24"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
                      <td className="px-5 py-4"><div className="h-4 bg-slate-200 rounded w-12"></div></td>
                    </tr>
                  ))
                ) : (
                  fees.map(f => (
                    <tr key={f.id} className="hover:bg-slate-50">
                      {editId === f.id ? (
                        <>
                          <td className="px-5 py-3 text-sm font-medium">{f.student?.name}</td>
                          <td className="px-5 py-3 text-sm">{f.student?.className}</td>
                          <td className="px-5 py-3"><input type="number" value={editForm.totalFee} onChange={e => setEditForm({...editForm, totalFee: e.target.value})} className="w-24 px-2 py-1 border rounded-lg text-sm" /></td>
                          <td className="px-5 py-3"><input type="number" value={editForm.paidAmount} onChange={e => setEditForm({...editForm, paidAmount: e.target.value})} className="w-24 px-2 py-1 border rounded-lg text-sm" /></td>
                          <td className="px-5 py-3"><select value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value})} className="px-2 py-1 border rounded-lg text-sm"><option value="UNPAID">Unpaid</option><option value="PAID">Paid</option><option value="PARTIAL">Partial</option></select></td>
                          <td className="px-5 py-3 flex gap-1"><button onClick={() => handleUpdate(f.id)} className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold">Save</button><button onClick={() => setEditId(null)} className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-bold">Cancel</button></td>
                        </>
                      ) : (
                        <>
                          <td className="px-5 py-4 font-bold text-slate-800">{f.student?.name}</td>
                          <td className="px-5 py-4 text-slate-600">{f.student?.className}</td>
                          <td className="px-5 py-4">Rs. {f.totalFee?.toLocaleString()}</td>
                          <td className="px-5 py-4 text-green-600 font-bold">Rs. {f.paidAmount?.toLocaleString()}</td>
                          <td className="px-5 py-4"><span className={`px-3 py-1 rounded-full text-xs font-bold ${f.status === "PAID" ? "bg-green-50 text-green-600" : f.status === "PARTIAL" ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-600"}`}>{f.status}</span></td>
                          <td className="px-5 py-4"><button onClick={() => { setEditId(f.id); setEditForm({ paidAmount: f.paidAmount?.toString(), status: f.status, totalFee: f.totalFee?.toString() }); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={16} /></button></td>
                        </>
                      )}
                    </tr>
                  ))
                )}
                {!loading && fees.length === 0 && <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">No fee records for this period.</td></tr>}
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
