"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock, Send, CheckCircle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import api from "@/lib/api";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await api.post("/public/contact", form);
      setMsg(res.data.message);
      setStatus("success");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setMsg("Failed to send message. Please try again.");
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Header />

      <section className="pt-20 bg-gradient-to-br from-rose-800 to-blue-900 text-white py-32">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-5xl md:text-6xl font-black mb-6">
            Get in <span className="text-rose-300">Touch</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-xl text-rose-100 max-w-2xl mx-auto">
            We&apos;d love to hear from you. Reach out for admissions, inquiries, or feedback.
          </motion.p>
        </div>
      </section>

      <section className="py-20 max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Info */}
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="space-y-8">
            <h2 className="text-3xl font-bold text-slate-900">Contact Information</h2>
            {[
              { icon: <MapPin size={22} />, title: "Address", text: "Main Campus, Near Railway Station, Faisalabad, Pakistan" },
              { icon: <Phone size={22} />, title: "Phone", text: "+92 300 1234567" },
              { icon: <Mail size={22} />, title: "Email", text: "info@quaidpublicschool.edu.pk" },
              { icon: <Clock size={22} />, title: "Office Hours", text: "Monday - Saturday, 8:00 AM - 3:00 PM" },
            ].map(item => (
              <div key={item.title} className="flex gap-4 items-start">
                <div className="p-3 bg-rose-50 text-rose-600 rounded-xl flex-shrink-0">{item.icon}</div>
                <div>
                  <h3 className="font-bold text-slate-800">{item.title}</h3>
                  <p className="text-slate-500">{item.text}</p>
                </div>
              </div>
            ))}

            {/* Map Embed */}
            <div className="rounded-2xl overflow-hidden h-[200px] bg-slate-200">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d217991.3987606741!2d72.89971731718453!3d31.418790629!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x392269f3707e5895%3A0x2a8f1fc9a4177b64!2sFaisalabad!5e0!3m2!1sen!2spk!4v1710000000000"
                width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy"
              />
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <div className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Send us a Message</h2>

              {status === "success" && (
                <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl flex items-center gap-2">
                  <CheckCircle size={20} /> {msg}
                </div>
              )}
              {status === "error" && (
                <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl">{msg}</div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-bold text-slate-700 mb-1 block">Name</label>
                    <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition font-medium" placeholder="Your name" />
                  </div>
                  <div>
                    <label className="text-sm font-bold text-slate-700 mb-1 block">Email</label>
                    <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition font-medium" placeholder="email@example.com" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Subject</label>
                  <input type="text" required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition font-medium" placeholder="How can we help?" />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Message</label>
                  <textarea required rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition font-medium resize-none" placeholder="Your message..." />
                </div>
                <button type="submit" disabled={status === "loading"} className="w-full bg-gradient-to-r from-rose-600 to-rose-700 text-white font-bold py-3.5 rounded-xl hover:from-rose-700 hover:to-rose-800 transition shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 disabled:opacity-70">
                  {status === "loading" ? "Sending..." : <><Send size={18} /> Send Message</>}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
