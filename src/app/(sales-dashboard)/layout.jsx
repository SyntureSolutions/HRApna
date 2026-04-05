"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "@/context/SessionContext";
import { LayoutDashboard, Users, UserPlus, FileText, CheckSquare, LogOut, Menu, User, X } from "lucide-react";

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
    return <div className="h-screen w-screen flex items-center justify-center bg-slate-50 text-slate-700 font-semibold">Authenticating Sales Access...</div>;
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
      <div className={`fixed lg:static inset-y-0 left-0 z-50 transform ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 w-80 bg-white shadow-xl border-r border-indigo-100 transition-transform duration-300 ease-in-out flex flex-col h-screen`}>
        <div className="flex-shrink-0 p-6 border-b border-indigo-50 bg-white">
          <div className="flex items-center space-x-3 justify-center">
            <Link
              href="/sales-dashboard"
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
              </div>
              <span className="text-xl font-bold text-slate-900 tracking-tight">WorkAxis</span>
            </Link>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <div key={item.label} className="space-y-1">
                <Link
                  href={item.href}
                  className={`flex items-center p-3 rounded-xl text-sm font-semibold transition-all duration-200 group ${isActive
                    ? "bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200"
                    : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                    }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 transition-colors ${isActive
                      ? "bg-indigo-100 text-indigo-600"
                      : "bg-slate-100/50 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600"
                      }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  {item.label}
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="flex-shrink-0 p-4 border-t border-slate-200 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-full flex items-center justify-center shadow-md shadow-indigo-200">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {user?.name || "Sales User"}
                </p>
                <p className="text-xs text-indigo-600 font-medium capitalize bg-indigo-50 px-2 py-0.5 rounded-full w-fit mt-0.5">{user?.role || "Sales Executive"}</p>
              </div>
            </div>
            <button
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              onClick={() => { logout(); router.push("/login"); }}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Mobile Header Menu Button */}
        <div className="lg:hidden bg-white border-b border-indigo-100 px-4 py-3 flex items-center">
           <button onClick={() => setSidebarOpen(true)} className="text-slate-500 hover:text-slate-800">
             <Menu className="w-6 h-6" />
           </button>
           <span className="ml-4 font-bold text-slate-800">Sales Dashboard</span>
        </div>
        
        <main className="flex-1 overflow-y-auto bg-slate-50/50 relative p-4 lg:p-8">
          {children}
        </main>
      </div>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
