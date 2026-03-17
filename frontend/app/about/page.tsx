"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MapPin, Eye, Target, BookOpen, Camera } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import api from "@/lib/api";

interface GalleryImg { id: string; title?: string; imageUrl: string; }

export default function AboutPage() {
  const [gallery, setGallery] = useState<GalleryImg[]>([]);
  const [selectedImg, setSelectedImg] = useState<string | null>(null);

  useEffect(() => {
    api.get("/public/gallery").then(r => setGallery(r.data)).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Header />

      {/* Hero */}
      <section className="pt-20 bg-gradient-to-br from-rose-800 to-blue-900 text-white py-32">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-5xl md:text-6xl font-black mb-6">
            About <span className="text-rose-300">Quaid Public School</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-xl text-rose-100 max-w-2xl mx-auto leading-relaxed">
            A legacy of excellence in education since 2006, nurturing future leaders in Faisalabad.
          </motion.p>
        </div>
      </section>

      {/* Info Cards */}
      <section className="py-20 max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: <MapPin size={28} />, title: "Our Location", desc: "Located in the heart of Faisalabad, our campus provides a safe, accessible, and modern learning environment with state-of-the-art facilities." },
            { icon: <Eye size={28} />, title: "Our Vision", desc: "To be the leading educational institution that empowers students with knowledge, values, and skills to excel in every field of life." },
            { icon: <Target size={28} />, title: "Our Standards", desc: "We uphold the highest academic standards, rigorous curriculum, and holistic development programs that produce well-rounded individuals." },
          ].map((card, i) => (
            <motion.div key={card.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="bg-white p-8 rounded-3xl shadow-lg shadow-slate-200/50 border border-slate-100 hover:-translate-y-2 transition-transform duration-300">
              <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl inline-block mb-4">{card.icon}</div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{card.title}</h3>
              <p className="text-slate-500 leading-relaxed">{card.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Key Facts */}
      <section className="py-16 bg-rose-800 text-white">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { num: "2006", label: "Established" },
            { num: "1200+", label: "Students" },
            { num: "80+", label: "Faculty" },
            { num: "18+", label: "Years" },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <h3 className="text-4xl md:text-5xl font-black text-rose-200">{stat.num}</h3>
              <p className="text-rose-100 font-medium mt-2">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Photo Gallery */}
      <section className="py-20 max-w-6xl mx-auto px-6">
        <motion.div className="text-center mb-12" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <h2 className="text-3xl font-extrabold text-slate-900 flex items-center justify-center gap-3">
            <Camera size={28} className="text-rose-600" /> Photo Gallery
          </h2>
          <p className="text-slate-500 mt-3">A glimpse into life at Quaid Public School</p>
        </motion.div>

        {gallery.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {gallery.map((img, i) => (
              <motion.div key={img.id} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: Math.min(i * 0.05, 0.5) }} className="relative group cursor-pointer rounded-2xl overflow-hidden aspect-square" onClick={() => setSelectedImg(img.imageUrl)}>
                <img src={img.imageUrl} alt={img.title || "Gallery"} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-end">
                  {img.title && <span className="text-white font-medium p-4 opacity-0 group-hover:opacity-100 transition-opacity">{img.title}</span>}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-center text-slate-400 py-12">Gallery images will be added by the admin soon.</p>
        )}
      </section>

      {/* Lightbox */}
      {selectedImg && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setSelectedImg(null)}>
          <img src={selectedImg} alt="Gallery" className="max-w-full max-h-[90vh] rounded-2xl" />
        </div>
      )}

      <Footer />
    </div>
  );
}
