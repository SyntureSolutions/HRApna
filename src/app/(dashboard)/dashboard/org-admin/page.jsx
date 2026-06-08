"use client";

import { useState, useEffect } from "react";
import { Building2, Users, ShieldCheck, Plus, Briefcase, ChevronRight, MapPin, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSession } from "@/context/SessionContext";

export default function OrgAdminDashboard() {
  const { user } = useSession();
  const [stats, setStats] = useState({ branches: 0, departments: 0, hr: 0, supervisors: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [branchRes, deptRes, usersRes] = await Promise.all([
          fetch("/api/crm/branches"),
          fetch("/api/crm/departments"),
          fetch("/api/admin/users")
        ]);

        const branchData = await branchRes.json();
        const deptData = await deptRes.json();
        const usersData = await usersRes.json();

        let hrCount = 0;
        let supervisorCount = 0;

        if (usersData.success && usersData.users) {
          usersData.users.forEach(u => {
            if (u.role === "hr") hrCount++;
            if (u.role === "supervisor") supervisorCount++;
          });
        }

        setStats({
          branches: branchData.data?.length || 0,
          departments: deptData.data?.length || 0,
          hr: hrCount,
          supervisors: supervisorCount,
        });
      } catch (err) {
        console.error("Failed to fetch dashboard stats", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [


    { title: "Active Branches", value: stats.branches, icon: MapPin, color: "text-blue-600", bg: "bg-blue-50", link: '/dashboard/org-admin/structure' },
    { title: "Departments", value: stats.departments, icon: Briefcase, color: "text-indigo-600", bg: "bg-indigo-50", link: '/dashboard/org-admin/structure' },
    { title: "HR Admins", value: stats.hr, icon: ShieldCheck, color: "text-emerald-600", bg: "bg-emerald-50", link: '/admin/users' },
    { title: "Supervisors", value: stats.supervisors, icon: Users, color: "text-purple-600", bg: "bg-purple-50", link: '/admin/users' },
  ];

  if (loading) return <div className="p-12 text-center text-slate-500"><Loader2 className="w-8 h-8 animate-spin mx-auto" /></div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-700">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Organization Dashboard</h1>
            <p className="text-slate-500 text-sm mt-0.5">Manage your organization's structure and access controls.</p>
          </div>
        </div>
      </div>

      {/* Stats & Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition group relative overflow-hidden">
             <div className="flex items-start justify-between">
               <div>
                  <p className="text-sm font-medium text-slate-500">{card.title}</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">{card.value}</p>
               </div>
               <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.bg} ${card.color}`}>
                  <card.icon className="w-5 h-5" />
               </div>
             </div>
             <div className="mt-6 pt-4 border-t border-slate-100">
                <Link 
                  href={card.link}
                  className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  <Plus className="w-4 h-4" /> Add New {card.title.replace('Active ', '').replace('s', '')}
                </Link>
             </div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Management Overview */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <h2 className="font-bold text-slate-900 flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-emerald-500" /> Administrative Users</h2>
               <Link href="/admin/users" className="text-sm font-medium text-indigo-600 flex items-center hover:underline">Manage All <ChevronRight className="w-4 h-4" /></Link>
            </div>
            <div className="p-6 flex-1 text-sm text-slate-600 space-y-4">
                <p>As an Organization Admin, your primary role is to delegate daily operations to HR and Supervisors.</p>
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                    <h3 className="font-bold text-emerald-800 mb-1">How it works:</h3>
                    <ol className="list-decimal pl-4 space-y-1 text-emerald-700">
                        <li>You create an HR or Supervisor account here.</li>
                        <li>They receive a welcome email with a secure setup link.</li>
                        <li>They set their password and begin managing the organization's daily HR tasks.</li>
                    </ol>
                </div>
            </div>
        </div>

        {/* Structural Overview */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <h2 className="font-bold text-slate-900 flex items-center gap-2"><Briefcase className="w-5 h-5 text-indigo-500" /> Structure Overview</h2>
               <Link href="/dashboard/org-admin/structure" className="text-sm font-medium text-indigo-600 flex items-center hover:underline">Manage <ChevronRight className="w-4 h-4" /></Link>
            </div>
            <div className="p-6 flex-1 text-sm text-slate-600">
               <p className="mb-4">Branches and Departments are the foundation of your organization's hierarchy. All employees will be assigned to a specific branch and department by the HR team.</p>
               <div className="space-y-3">
                   <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-lg">
                       <div className="flex items-center gap-3 font-medium text-slate-700"><MapPin className="w-4 h-4 text-slate-400" /> Main Headquarters (Branch)</div>
                       <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">Primary</span>
                   </div>
                   <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-lg">
                       <div className="flex items-center gap-3 font-medium text-slate-700"><Briefcase className="w-4 h-4 text-slate-400" /> Engineering (Department)</div>
                       <span className="text-xs text-slate-500">2 Supervisors</span>
                   </div>
                   <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-lg">
                       <div className="flex items-center gap-3 font-medium text-slate-700"><Briefcase className="w-4 h-4 text-slate-400" /> Human Resources (Department)</div>
                       <span className="text-xs text-slate-500">1 HR Admin</span>
                   </div>
               </div>
            </div>
        </div>
      </div>
    </div>
  );
}
