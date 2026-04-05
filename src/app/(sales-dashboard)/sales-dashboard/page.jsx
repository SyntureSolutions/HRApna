"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/context/SessionContext";
import { TrendingUp, Users, Bell, Trophy, ArrowUpRight, Clock } from "lucide-react";
import { motion } from "framer-motion";

const STAGE_COLORS = {
  "Prospecting": "bg-slate-100 text-slate-700",
  "Qualification": "bg-blue-100 text-blue-700",
  "Proposal": "bg-amber-100 text-amber-700",
  "Negotiation": "bg-purple-100 text-purple-700",
  "Closed Won": "bg-emerald-100 text-emerald-700",
  "Closed Lost": "bg-red-100 text-red-700",
};

const LEAD_STATUS_COLORS = {
  "New": "bg-indigo-100 text-indigo-700",
  "Contacted": "bg-blue-100 text-blue-700",
  "Qualified": "bg-green-100 text-green-700",
  "Opportunity": "bg-amber-100 text-amber-700",
  "Lost": "bg-red-100 text-red-700",
};

function StatCard({ label, value, icon: Icon, color, prefix = "" }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-start gap-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider mb-1">{label}</p>
        <p className="text-3xl font-bold text-slate-900">{prefix}{typeof value === "number" ? value.toLocaleString("en-IN") : value}</p>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm animate-pulse">
      <div className="h-4 bg-slate-200 rounded w-1/2 mb-4"></div>
      <div className="h-8 bg-slate-200 rounded w-1/3"></div>
    </div>
  );
}

export default function SalesDashboardPage() {
  const { user } = useSession();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/sales/dashboard");
        const data = await res.json();
        if (data.success) {
          setStats(data.data);
        } else {
          setError(data.error || "Failed to load dashboard data.");
        }
      } catch (err) {
        setError("Network error — could not reach the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-xl p-8 text-white shadow-md">
        <h1 className="text-3xl font-bold tracking-tight mb-1">
          Welcome back, {user?.name} 👋
        </h1>
        <p className="text-indigo-200 text-base">
          Here is your real-time CRM overview for today.
        </p>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm font-medium">
          ⚠️ {error}
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {loading ? (
          [1, 2, 3, 4].map(i => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              label="Active Deals"
              value={stats?.activeDeals ?? 0}
              icon={TrendingUp}
              color="bg-indigo-50 text-indigo-600"
            />
            <StatCard
              label="Pipeline Value"
              value={stats?.pipelineValue ?? 0}
              icon={ArrowUpRight}
              color="bg-emerald-50 text-emerald-600"
              prefix="₹"
            />
            <StatCard
              label="Upcoming Follow-ups"
              value={stats?.pendingFollowUps ?? 0}
              icon={Bell}
              color="bg-amber-50 text-amber-600"
            />
            <StatCard
              label="Deals Won (This Month)"
              value={stats?.dealsWonThisMonth ?? 0}
              icon={Trophy}
              color="bg-purple-50 text-purple-600"
            />
          </>
        )}
      </div>

      {/* Bottom: Recent Deals + Recent Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Deals */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              Recent Pipeline Deals
            </h2>
            <a href="/sales-dashboard/pipeline" className="text-xs text-indigo-600 font-semibold hover:underline">
              View All →
            </a>
          </div>
          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-center text-slate-400 animate-pulse text-sm">Loading...</div>
            ) : stats?.recentDeals?.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                No pipeline deals yet. Add your first deal!
              </div>
            ) : (
              stats?.recentDeals?.map((deal) => (
                <div key={deal._id} className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{deal.dealName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{deal.accountId?.companyName || "Unknown Account"}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900 text-sm">₹{deal.dealValue?.toLocaleString("en-IN")}</p>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full mt-1 inline-block ${STAGE_COLORS[deal.stage] || "bg-slate-100 text-slate-600"}`}>
                      {deal.stage}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Leads */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-500" />
              Recent Leads
            </h2>
            <a href="/sales-dashboard/leads" className="text-xs text-indigo-600 font-semibold hover:underline">
              View All →
            </a>
          </div>
          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-center text-slate-400 animate-pulse text-sm">Loading...</div>
            ) : stats?.recentLeads?.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                No leads yet. Capture your first lead!
              </div>
            ) : (
              stats?.recentLeads?.map((lead) => (
                <div key={lead._id} className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{lead.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{lead.company || "No Company"} · {lead.source}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block ${LEAD_STATUS_COLORS[lead.status] || "bg-slate-100 text-slate-600"}`}>
                      {lead.status}
                    </span>
                    <p className="text-xs text-slate-400 mt-1">Score: {lead.leadScore}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
