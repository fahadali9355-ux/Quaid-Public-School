"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { GraduationCap, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  
  // Determine if we are on the homepage banner where header should be transparent
  const isHome = pathname === "/";
  const isTransparent = isHome && !scrolled && !mobileOpen;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header 
      className={`fixed w-full top-0 z-50 transition-all duration-300 ${
        isTransparent 
          ? "bg-transparent py-2" 
          : "bg-white/95 backdrop-blur-md shadow-sm py-0"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className={`p-2 rounded-xl transition-colors duration-300 ${isTransparent ? 'bg-transparent' : 'bg-rose-700 shadow-md'}`}>
            <img src="/favicon.ico" alt="Logo" className="h-10 w-10" />
          </div>
          <div className="flex flex-col">
            <span className={`font-serif font-bold text-2xl tracking-normal transition-colors duration-300 leading-tight ${isTransparent ? 'text-white' : 'text-slate-900'}`}>
              Quaid Public School
            </span>
            <span className={`text-[10px] uppercase tracking-wider font-semibold transition-colors duration-300 ${isTransparent ? 'text-white/70' : 'text-slate-500'}`}>
              Excellence in Education
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex gap-1 items-center">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-5 py-2 rounded-full font-medium transition-all duration-200 text-sm ${
                pathname === link.href && !isTransparent
                  ? "bg-rose-600 text-white shadow-[0_0_15px_rgba(225,29,72,0.4)]"
                  : isTransparent 
                    ? pathname === link.href ? "bg-[#1e3a8a] text-white" : "text-white/90 hover:bg-white/10"
                    : "text-slate-600 hover:text-rose-700 hover:bg-rose-50"
              }`}
            >
              {link.label}
            </Link>
          ))}
          
          <div className="flex items-center gap-2 ml-4 pl-4 border-l border-opacity-20 transition-colors duration-300 border-current">
            <Link
              href="/login"
              className={`px-5 py-2 font-medium transition-all duration-200 text-sm ${
                isTransparent ? "text-white/90 hover:text-white" : "text-slate-600 hover:text-rose-700"
              }`}
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="px-6 py-2.5 text-slate-900 font-semibold bg-[#eab308] rounded-full hover:bg-[#ca8a04] transition-colors duration-200 shadow-lg shadow-black/10 text-sm"
            >
              Sign Up
            </Link>
          </div>
        </nav>

        {/* Mobile Hamburger */}
        <button
          className={`md:hidden p-2 transition-colors duration-300 ${isTransparent ? 'text-white' : 'text-slate-700'}`}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-white border-t border-slate-100 overflow-hidden absolute w-full"
          >
            <nav className="flex flex-col p-4 gap-3">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 rounded-xl text-slate-700 font-semibold hover:bg-rose-50 transition"
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex gap-3 mt-2 px-2 pb-2">
                <Link href="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-4 py-3 text-rose-800 font-bold bg-rose-50 rounded-xl">Login</Link>
                <Link href="/signup" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-4 py-3 text-slate-900 font-bold bg-[#eab308] rounded-xl">Sign Up</Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
