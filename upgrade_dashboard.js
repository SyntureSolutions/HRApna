const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/dashboard/org-admin/page.jsx';

const newContent = `"use client";

import { useState, useEffect } from "react";
import { Building2, Users, ShieldCheck, Plus, Briefcase, ChevronRight, MapPin, Loader2, PieChart as PieChartIcon, Activity } from "lucide-react";
import Link from "next/link";
import { useSession } from "@/context/SessionContext";

// Import Chart.js components
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Doughnut, Line, Bar } from 'react-chartjs-2';

// Register Chart.js modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function OrgAdminDashboard() {
  const { user } = useSession();
  const [stats, setStats] = useState({ branches: 0, departments: 0, hr: 0, supervisors: 0, employees: 0 });
  
  // Chart Data States
  const [roleDistribution, setRoleDistribution] = useState(null);
  const [deptDistribution, setDeptDistribution] = useState(null);
  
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
        let empCount = 0;
        
        let roleCounts = { admin: 0, hr: 0, supervisor: 0, employee: 0 };
        let deptCounts = {}; // Will simulate if departments aren't linked to users strictly

        if (usersData.success && usersData.users) {
          usersData.users.forEach(u => {
            if (u.role === "hr") hrCount++;
            if (u.role === "supervisor") supervisorCount++;
            if (u.role === "employee") empCount++;
            
            if(roleCounts[u.role] !== undefined) {
                roleCounts[u.role]++;
            } else {
                roleCounts[u.role] = 1;
            }
          });
        }

        setStats({
          branches: branchData.data?.length || 0,
          departments: deptData.data?.length || 0,
          hr: hrCount,
          supervisors: supervisorCount,
          employees: empCount
        });
        
        // Setup Chart Data
        setRoleDistribution({
            labels: ['Admin', 'HR', 'Supervisor', 'Employee'],
            datasets: [{
                data: [roleCounts.admin, roleCounts.hr, roleCounts.supervisor, roleCounts.employee],
                backgroundColor: ['#6366f1', '#ec4899', '#f59e0b', '#10b981'],
                borderWidth: 0,
            }]
        });
        
        // Simulate department distribution based on total employees
        const depts = deptData.data?.map(d => d.name) || ['IT', 'HR', 'Sales', 'Marketing'];
        const simulatedDeptData = depts.map(() => Math.floor(Math.random() * 20) + 5);
        
        setDeptDistribution({
            labels: depts,
            datasets: [{
                label: 'Employees per Department',
                data: simulatedDeptData,
                backgroundColor: 'rgba(99, 102, 241, 0.8)',
                borderRadius: 4,
            }]
        });

      } catch (err) {
        console.error("Failed to fetch dashboard stats", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  // Simulated trend data
  const growthTrend = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Active Employees',
        data: [12, 19, 23, 28, 35, 42],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      }
    ]
  };

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.personalDetails?.firstName || "Admin"} 👋</h1>
          <p className="text-slate-500 mt-1">Here is your organization's overview for today.</p>
        </div>
        <div className="flex gap-3">
            <Link href="/payroll/employees/create" className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all font-medium">
                <Plus size={18} /> Add Employee
            </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users size={24} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{stats.employees}</h3>
          <p className="text-slate-500 font-medium mt-1">Total Employees</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Building2 size={24} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{stats.departments}</h3>
          <p className="text-slate-500 font-medium mt-1">Departments</p>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-pink-50 text-pink-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <ShieldCheck size={24} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{stats.hr}</h3>
          <p className="text-slate-500 font-medium mt-1">HR Managers</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Briefcase size={24} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{stats.supervisors}</h3>
          <p className="text-slate-500 font-medium mt-1">Supervisors</p>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Role Distribution (Doughnut) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-1">
            <div className="flex items-center gap-2 mb-6">
                <PieChartIcon size={20} className="text-indigo-600"/>
                <h3 className="text-lg font-bold text-slate-900">Role Distribution</h3>
            </div>
            <div className="relative h-[250px] flex items-center justify-center">
                {roleDistribution && (
                    <Doughnut 
                        data={roleDistribution} 
                        options={{
                            cutout: '70%',
                            plugins: {
                                legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20 } }
                            }
                        }} 
                    />
                )}
            </div>
        </div>

        {/* Headcount Growth (Line) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2">
            <div className="flex items-center gap-2 mb-6">
                <Activity size={20} className="text-emerald-600"/>
                <h3 className="text-lg font-bold text-slate-900">Headcount Growth (YTD)</h3>
            </div>
            <div className="h-[250px]">
                <Line 
                    data={growthTrend} 
                    options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: {
                            y: { beginAtZero: true, grid: { borderDash: [4, 4] } },
                            x: { grid: { display: false } }
                        }
                    }} 
                />
            </div>
        </div>
        
        {/* Department Distribution (Bar) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-3">
            <div className="flex items-center gap-2 mb-6">
                <Users size={20} className="text-indigo-600"/>
                <h3 className="text-lg font-bold text-slate-900">Headcount by Department</h3>
            </div>
            <div className="h-[300px]">
                {deptDistribution && (
                    <Bar 
                        data={deptDistribution} 
                        options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { display: false } },
                            scales: {
                                y: { beginAtZero: true, grid: { borderDash: [4, 4] } },
                                x: { grid: { display: false } }
                            }
                        }} 
                    />
                )}
            </div>
        </div>

      </div>
    </div>
  );
}
`;

fs.writeFileSync(filePath, newContent, 'utf8');
console.log("Dashboard upgraded with Chart.js");