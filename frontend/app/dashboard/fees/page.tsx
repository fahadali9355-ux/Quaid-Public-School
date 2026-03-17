"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { motion } from "framer-motion";
import { LayoutDashboard, FileText, CreditCard, User as UserIcon, CheckCircle, AlertCircle, Clock } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/api";

interface Fee {
  id: string; month: number; year: number; totalFee: number;
  paidAmount: number; status: string; paidDate: string | null;
}

const MONTHS = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function FeeStatus() {
  const router = useRouter();
  const { ready } = useAuthGuard();
  const [fees, setFees] = useState<Fee[]>([]);

  useEffect(() => { if (ready) api.get("/student/fees").then(r => setFees(r.data)).catch(() => {}); }, [ready]);

  if (!ready) return null;

  const menuItems = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { href: "/dashboard/results", label: "My Results", icon: <FileText size={20} /> },
    { href: "/dashboard/fees", label: "Fee Status", icon: <CreditCard size={20} /> },
    { href: "/dashboard/profile", label: "Profile", icon: <UserIcon size={20} /> },
  ];

  const statusIcon = (s: string) => {
    if (s === "PAID") return <span className="flex items-center gap-1 text-green-600 font-bold text-sm"><CheckCircle size={16} /> Paid</span>;
    if (s === "PARTIAL") return <span className="flex items-center gap-1 text-amber-600 font-bold text-sm"><Clock size={16} /> Partial</span>;
    return <span className="flex items-center gap-1 text-red-600 font-bold text-sm"><AlertCircle size={16} /> Unpaid</span>;
  };

  const totalPending = fees.filter(f => f.status !== "PAID").reduce((sum, f) => sum + (f.totalFee - f.paidAmount), 0);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar title="QPS Portal" subtitle="Student" menuItems={menuItems} />
      <main className="flex-1 md:ml-64 p-8">
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-extrabold text-slate-900 mb-8">Fee Status</motion.h1>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-sm text-slate-500 font-bold uppercase mb-1">Total Records</p>
            <h3 className="text-3xl font-black text-slate-800">{fees.length}</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-sm text-slate-500 font-bold uppercase mb-1">Paid</p>
            <h3 className="text-3xl font-black text-green-600">{fees.filter(f => f.status === "PAID").length}</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-sm text-slate-500 font-bold uppercase mb-1">Pending Amount</p>
            <h3 className="text-3xl font-black text-red-600">Rs. {totalPending.toLocaleString()}</h3>
          </div>
        </div>

        {fees.length > 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    {["Month", "Total Fee", "Paid", "Remaining", "Status", "Paid Date"].map(h => (
                      <th key={h} className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fees.map(f => (
                    <tr key={f.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4 font-bold text-slate-800">{MONTHS[f.month]} {f.year}</td>
                      <td className="px-6 py-4 text-slate-600">Rs. {f.totalFee.toLocaleString()}</td>
                      <td className="px-6 py-4 text-green-600 font-bold">Rs. {f.paidAmount.toLocaleString()}</td>
                      <td className="px-6 py-4 text-red-600 font-bold">Rs. {(f.totalFee - f.paidAmount).toLocaleString()}</td>
                      <td className="px-6 py-4">{statusIcon(f.status)}</td>
                      <td className="px-6 py-4 text-slate-500 text-sm">{f.paidDate ? new Date(f.paidDate).toLocaleDateString() : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          <div className="text-center py-20 text-slate-400">
            <CreditCard size={48} className="mx-auto mb-4 text-slate-300" />
            <p className="text-lg font-medium">No fee records found.</p>
          </div>
        )}
      </main>
    </div>
  );
}
