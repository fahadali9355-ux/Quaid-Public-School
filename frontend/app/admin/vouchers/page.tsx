"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { ShieldAlert, Users, BookOpen, CreditCard, FileText, ClipboardList, Image, MessageSquare, DollarSign, Download } from "lucide-react";
import Sidebar from "@/components/Sidebar";

export default function AdminVouchers() {
  const router = useRouter();
  const { ready, user } = useAuthGuard("ADMIN");
  const [form, setForm] = useState({ studentName: "", className: "", rollNo: "", feeAmount: "", month: "", year: new Date().getFullYear().toString() });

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

  const generateVoucher = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><title>Fee Voucher - Quaid Public School</title>
    <style>
      * { margin: 0; box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
      body { padding: 30px; background: #f8fafc; }
      .voucher { max-width: 600px; margin: 0 auto; background: white; border: 2px solid #0d9488; border-radius: 16px; overflow: hidden; }
      .header { background: linear-gradient(135deg, #0d9488, #1e40af); color: white; padding: 24px; text-align: center; }
      .header h1 { font-size: 24px; margin-bottom: 4px; }
      .header p { font-size: 13px; opacity: 0.9; }
      .body { padding: 24px; }
      .row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e2e8f0; }
      .row:last-child { border-bottom: none; }
      .label { color: #64748b; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
      .value { color: #0f172a; font-weight: 700; font-size: 15px; }
      .total { background: #f0fdfa; padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid #0d9488; }
      .total .label { font-size: 16px; color: #0d9488; }
      .total .value { font-size: 24px; color: #0d9488; }
      .footer { text-align: center; padding: 16px; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
      @media print { body { padding: 0; background: white; } }
    </style></head><body>
    <div class="voucher">
      <div class="header"><h1>QUAID PUBLIC SCHOOL</h1><p>Official Fee Voucher</p></div>
      <div class="body">
        <div class="row"><span class="label">Student Name</span><span class="value">${form.studentName}</span></div>
        <div class="row"><span class="label">Class</span><span class="value">${form.className}</span></div>
        <div class="row"><span class="label">Roll Number</span><span class="value">${form.rollNo}</span></div>
        <div class="row"><span class="label">Month / Year</span><span class="value">${form.month} ${form.year}</span></div>
        <div class="row"><span class="label">Issue Date</span><span class="value">${new Date().toLocaleDateString()}</span></div>
      </div>
      <div class="total"><span class="label">Total Fee Amount</span><span class="value">Rs. ${parseInt(form.feeAmount || "0").toLocaleString()}</span></div>
      <div class="footer">This is a system-generated voucher. Please pay at the school office.<br/>© ${new Date().getFullYear()} Quaid Public School</div>
    </div>
    <script>setTimeout(()=>window.print(),500)</script>
    </body></html>`);
    w.document.close();
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar title="Admin Panel" subtitle="Control Room" menuItems={menuItems} accentColor="red" />
      <main className="flex-1 md:ml-64 p-8">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-black text-slate-900 mb-8">Fee Voucher Generator</motion.h1>

        <div className="max-w-xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <p className="text-sm text-slate-500 mb-6">Enter student details to generate a printable fee voucher.</p>
            <form onSubmit={e => { e.preventDefault(); generateVoucher(); }} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Student Name</label>
                  <input type="text" required value={form.studentName} onChange={e => setForm({...form, studentName: e.target.value})} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" placeholder="Ali Raza" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Class</label>
                  <input type="text" required value={form.className} onChange={e => setForm({...form, className: e.target.value})} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" placeholder="10th" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Roll Number</label>
                  <input type="text" required value={form.rollNo} onChange={e => setForm({...form, rollNo: e.target.value})} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" placeholder="101" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Fee Amount (Rs.)</label>
                  <input type="number" required value={form.feeAmount} onChange={e => setForm({...form, feeAmount: e.target.value})} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" placeholder="5000" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Month</label>
                  <input type="text" required value={form.month} onChange={e => setForm({...form, month: e.target.value})} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" placeholder="March" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Year</label>
                  <input type="number" required value={form.year} onChange={e => setForm({...form, year: e.target.value})} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 outline-none font-medium" />
                </div>
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-rose-600 to-rose-700 text-white font-bold py-3.5 rounded-xl hover:from-rose-700 hover:to-rose-800 transition flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30">
                <Download size={18} /> Generate & Print Voucher
              </button>
            </form>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
