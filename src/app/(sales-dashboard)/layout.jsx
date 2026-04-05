"use client";

import { useSession } from "@/context/SessionContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { LayoutDashboard, Users, UserPlus, FileText, CheckSquare, LogOut, Menu } from "lucide-react";

export default function SalesLayout({ children }) {
  const { user, loading, logout } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (!loading && (!user || !user.isSales)) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user || !user.isSales) {
    return <div className="h-screen w-screen flex items-center justify-center bg-slate-50">Authenticating Sales Access...</div>;
  }

  const navItems = [
    { label: "Dashboard", href: "/sales-dashboard", icon: LayoutDashboard },
    { label: "Accounts", href: "/sales-dashboard/accounts", icon: Users },
    { label: "Leads", href: "/sales-dashboard/leads", icon: UserPlus },
    { label: "Pipeline", href: "/sales-dashboard/pipeline", icon: CheckSquare },
    { label: "Quotations", href: "/sales-dashboard/quotes", icon: FileText },
  ];

  return (
    <div className="flex bg-slate-50 min-h-screen font-sans">
      {/* Sidebar */}
      <div className={`fixed lg:static inset-y-0 left-0 z-50 transform ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 w-64 bg-slate-900 text-white transition-transform duration-200 ease-in-out flex flex-col`}>
        <div className="flex items-center justify-between p-6">
          <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">Bizmate CRM</span>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <Menu className="w-6 h-6" />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-slate-800">
           <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Logged in as</p>
           <p className="font-semibold text-lg">{user.name}</p>
           <p className="text-sm text-indigo-400">{user.role}</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-6">
          <ul className="space-y-2 px-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <li key={item.label}>
                  <Link href={item.href} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/20" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"}`}>
                    <Icon className="w-5 h-5" />
                    <span className="font-medium text-sm">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={() => { logout(); router.push("/login"); }}
            className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors px-4 py-3 w-full"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium text-sm">Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Mobile Header Menu Button */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center">
           <button onClick={() => setSidebarOpen(true)} className="text-slate-500 hover:text-slate-800">
             <Menu className="w-6 h-6" />
           </button>
           <span className="ml-4 font-bold text-slate-800">CRM Dashboard</span>
        </div>
        
        <main className="flex-1 overflow-y-auto bg-slate-50/50 relative p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
