"use client";

import { useSession } from "@/context/SessionContext";
import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  Users, 
  DollarSign, 
  CheckCircle, 
  Clock, 
  Plus, 
  ArrowUpRight,
  TrendingUp,
  Briefcase
} from "lucide-react";

// Components
import { KPICard } from "@/components/sales/KPICard";
import { SalesChart } from "@/components/sales/SalesChart";
import { PipelineSnapshot } from "@/components/sales/PipelineSnapshot";
import { ActivityFeed } from "@/components/sales/ActivityFeed";
import { TaskSection } from "@/components/sales/TaskSection";
import { Skeleton } from "@/components/ui/skeleton";

export default function SalesDashboardPage() {
  const { user } = useSession();
  const [loading, setLoading] = useState(true);
  const [pipeline, setPipeline] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [pipelineRes, activitiesRes] = await Promise.all([
          axios.get("/api/sales/pipeline"),
          axios.get("/api/sales/activities")
        ]);
        
        if (pipelineRes.data.success) setPipeline(pipelineRes.data.data);
        if (activitiesRes.data.success) setActivities(activitiesRes.data.data);
      } catch (error) {
        console.error("Dashboard Data Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const metrics = [
    {
      title: "Active Deals",
      value: pipeline.length,
      trend: "up",
      trendValue: 12,
      icon: Briefcase,
      color: "text-indigo-600",
      bg: "bg-indigo-50"
    },
    {
      title: "Pipeline Value",
      value: `₹${pipeline.reduce((sum, d) => sum + d.dealValue, 0).toLocaleString()}`,
      trend: "up",
      trendValue: 8,
      icon: DollarSign,
      color: "text-emerald-600",
      bg: "bg-emerald-50"
    },
    {
      title: "Deals Won",
      value: pipeline.filter(d => d.stage === "Closed Won").length,
      trend: "up",
      trendValue: 5,
      icon: CheckCircle,
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      title: "Conversion Rate",
      value: "24%",
      trend: "down",
      trendValue: 2,
      icon: TrendingUp,
      color: "text-rose-600",
      bg: "bg-rose-50"
    }
  ];

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-32 w-full bg-slate-100 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-40 bg-slate-100 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           <div className="lg:col-span-2 h-96 bg-slate-100 rounded-2xl" />
           <div className="h-96 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-12"
    >
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
           <ArrowUpRight className="w-64 h-64 text-indigo-600 rotate-12" />
        </div>
        
        <div className="space-y-2 relative z-10">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">{user?.name}</span>
          </h1>
          <p className="text-slate-500 text-lg max-w-2xl">
            You have <span className="text-indigo-600 font-bold">12 new leads</span> to follow up on today. Your sales momentum is up 15% from last week.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
           <button className="flex items-center gap-2 px-6 py-3.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm active:scale-95">
              Set Goal
           </button>
           <button className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold rounded-2xl hover:shadow-lg hover:shadow-indigo-200 transition-all active:scale-95">
              <Plus className="w-5 h-5" />
              Add Opportunity
           </button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {metrics.map((metric, idx) => (
           <KPICard 
             key={idx}
             title={metric.title}
             value={metric.value}
             trend={metric.trend}
             trendValue={metric.trendValue}
             icon={metric.icon}
             colorClass={metric.color}
             bgClass={metric.bg}
           />
         ))}
      </div>

      {/* Main Stats Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <SalesChart />
        <PipelineSnapshot data={pipeline} />
      </div>

      {/* Bottom Insights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <TaskSection />
         <ActivityFeed activities={activities.slice(0, 5)} />
         
         {/* Quick Action Summary Card */}
         <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl lg:col-span-1">
            <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />
            
            <h3 className="text-2xl font-bold mb-4">Pipeline Velocity</h3>
            <p className="text-slate-400 mb-8 leading-relaxed">
               Your average deal closure time has decreased by <span className="text-emerald-400 font-bold">3 days</span> this month. Keep up the high engagement!
            </p>
            
            <div className="space-y-4">
               <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/10">
                  <span className="text-slate-300 text-sm">Avg. Deal Size</span>
                  <span className="font-bold text-lg">₹42,500</span>
               </div>
               <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/10">
                  <span className="text-slate-300 text-sm">Sales Cycle</span>
                  <span className="font-bold text-lg">18 Days</span>
               </div>
            </div>
            
            <button className="w-full mt-8 py-4 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-2xl transition-all shadow-lg active:scale-95">
               View Full Report
            </button>
         </div>
      </div>
    </motion.div>
  );
}
