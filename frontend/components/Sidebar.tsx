"use client";

import { useRouter, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/useAuthStore";
import { LogOut, GraduationCap, Shield } from "lucide-react";
import Link from "next/link";

interface MenuItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface SidebarProps {
  title: string;
  subtitle?: string;
  menuItems: MenuItem[];
  accentColor?: string; // e.g. "rose" or "red"
}

export default function Sidebar({ title, subtitle, menuItems, accentColor = "rose" }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const isAdmin = accentColor === "red";
  const logoColors = isAdmin ? "bg-red-600" : "bg-rose-600";
  const activeClasses = isAdmin
    ? "bg-red-600/20 text-red-400 border border-red-500/20"
    : "bg-rose-600/20 text-rose-400 border border-rose-500/20";

  return (
    <motion.aside
      initial={{ x: -200, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-64 bg-slate-900 text-white flex-col hidden md:flex fixed h-full z-20 shadow-2xl"
    >
      <div className={`p-6 flex items-center gap-3 border-b border-slate-800 ${isAdmin ? "bg-slate-950" : ""}`}>
        <div className={`p-2 ${logoColors} rounded-lg`}>
          {isAdmin ? <Shield className="h-6 w-6 text-white" /> : <GraduationCap className="h-6 w-6 text-white" />}
        </div>
        <div>
          <span className="font-bold text-lg tracking-wide block">{title}</span>
          {subtitle && (
            <span className={`text-xs ${isAdmin ? "text-red-400" : "text-rose-400"} font-bold uppercase tracking-widest`}>
              {subtitle}
            </span>
          )}
        </div>
      </div>

      <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                isActive
                  ? activeClasses
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              {item.icon}
              <span className="flex-1">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className={`p-4 border-t border-slate-800 ${isAdmin ? "bg-slate-950" : ""}`}>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl font-medium transition-colors"
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </motion.aside>
  );
}
