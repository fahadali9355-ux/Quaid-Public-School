"use client";

import Link from "next/link";
import { GraduationCap, MapPin, Phone, Mail, ArrowRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8">
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-12">
        <div>
          <div className="flex items-center gap-3 mb-6">
            <GraduationCap className="text-rose-400 h-8 w-8" />
            <span className="font-bold text-2xl text-white">Quaid Public School</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Shaping the future through excellence in education, moral training, and character building since 2006.
          </p>
        </div>

        <div>
          <h4 className="text-white font-bold text-lg mb-6">Contact Us</h4>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <MapPin size={18} className="text-rose-400 flex-shrink-0" />
              <span>Main Campus, Faisalabad</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone size={18} className="text-rose-400 flex-shrink-0" />
              <span>+92 300 1234567</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail size={18} className="text-rose-400 flex-shrink-0" />
              <span>info@quaidpublicschool.edu.pk</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-white font-bold text-lg mb-6">Quick Links</h4>
          <div className="flex flex-col gap-3">
            <Link href="/about" className="hover:text-rose-400 transition flex items-center gap-2">
              <ArrowRight size={14} /> About Us
            </Link>
            <Link href="/contact" className="hover:text-rose-400 transition flex items-center gap-2">
              <ArrowRight size={14} /> Contact
            </Link>
            <Link href="/login" className="hover:text-rose-400 transition flex items-center gap-2">
              <ArrowRight size={14} /> Student Portal
            </Link>
            <Link href="/login" className="hover:text-rose-400 transition flex items-center gap-2">
              <ArrowRight size={14} /> Teacher Portal
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 mt-16 pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} Quaid Public School. All rights reserved. Founded by Syed Fakhir Imam.
      </div>
    </footer>
  );
}
