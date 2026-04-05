"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";
import { DashboardCard } from "./DashboardCard";

export function KPICard({ 
  title, 
  value, 
  trend, 
  trendValue, 
  icon: Icon, 
  colorClass = "text-indigo-600",
  bgClass = "bg-indigo-50"
}) {
  const isPositive = trend === "up";

  return (
    <DashboardCard className="relative overflow-hidden group">
      <div className="flex justify-between items-start">
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-slate-900 tracking-tight">{value}</h3>
          </div>
          
          {trendValue && (
            <div className={`flex items-center gap-1.5 text-sm font-semibold ${isPositive ? "text-emerald-600" : "text-rose-600"}`}>
              {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span>{isPositive ? "+" : "-"}{trendValue}%</span>
              <span className="text-slate-400 font-normal ml-0.5">vs last month</span>
            </div>
          )}
        </div>

        <div className={`p-3 rounded-xl ${bgClass} ${colorClass} transition-transform group-hover:scale-110 duration-300`}>
          {Icon && <Icon className="w-6 h-6" />}
        </div>
      </div>

      {/* Mini Sparkline Placeholder - Implementation with CSS for a clean look */}
      <div className="mt-6 h-12 w-full flex items-end gap-1 opacity-20 group-hover:opacity-40 transition-opacity duration-500">
        {[20, 35, 25, 45, 30, 55, 40, 65, 50, 75, 60, 85].map((h, i) => (
          <div 
            key={i} 
            className={`flex-1 ${bgClass.replace('bg-', 'bg-current')} min-w-[3px] rounded-t-sm`}
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </DashboardCard>
  );
}
