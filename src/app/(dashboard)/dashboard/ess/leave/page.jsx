"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Calendar, CheckCircle, XCircle, Clock, AlertCircle, Loader2, RefreshCw, Plus
} from "lucide-react";
import Link from "next/link";

const STATUS_CONFIG = {
  Pending_HR: { label: "Pending HR Approval", color: "text-blue-600 bg-blue-50 border-blue-200", icon: Clock },
  Pending_Supervisor: { label: "Pending Supervisor", color: "text-amber-600 bg-amber-50 border-amber-200", icon: Clock },
  Approved: { label: "Approved", color: "text-emerald-600 bg-emerald-50 border-emerald-200", icon: CheckCircle },
  Rejected: { label: "Rejected", color: "text-red-600 bg-red-50 border-red-200", icon: XCircle },
  Cancelled: { label: "Cancelled", color: "text-slate-500 bg-slate-50 border-slate-200", icon: XCircle },
  Pending: { label: "Pending", color: "text-amber-600 bg-amber-50 border-amber-200", icon: Clock },
};

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${config.color}`}>
      <Icon className="w-3 h-3" />
      {config.label}
    </span>
  );
}

export default function MyLeavesPage() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/leave/applications?limit=50");
      const data = await res.json();
      setLeaves(data.applications || []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchLeaves(); }, [fetchLeaves]);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Leave Requests</h1>
          <p className="text-slate-500 text-sm mt-0.5">Track all your leave applications and their status.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchLeaves}
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 px-4 py-2 rounded-xl text-sm text-slate-600 transition shadow-sm"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <Link
            href="/dashboard/ess/leave/request"
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition shadow-md"
          >
            <Plus className="w-4 h-4" /> New Request
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : leaves.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-16 text-center">
          <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-slate-700 font-semibold text-lg">No leave requests yet</h3>
          <p className="text-slate-400 text-sm mt-1">Click "New Request" to submit your first leave application.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100">
            {leaves.map((leave) => (
              <div key={leave._id} className="px-6 py-5 hover:bg-slate-50 transition">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-semibold text-slate-800 text-sm">{leave.leaveType} Leave</span>
                      <StatusBadge status={leave.status} />
                    </div>
                    <p className="text-slate-500 text-xs">
                      {new Date(leave.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {" → "}
                      {new Date(leave.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      <span className="ml-2 font-semibold text-slate-600">({leave.totalDays} {leave.totalDays === 1 ? "day" : "days"})</span>
                    </p>
                    {leave.reason && (
                      <p className="text-slate-400 text-xs mt-1 italic">"{leave.reason}"</p>
                    )}
                  </div>
                  <div className="text-right text-xs text-slate-400 shrink-0">
                    {new Date(leave.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </div>
                </div>

                {/* Show supervisor's optional note if available */}
                {leave.supervisorAction && leave.supervisorAction !== "Pending_Optional" && (
                  <div className="mt-3 px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600">
                    <span className="font-semibold">Supervisor note: </span>
                    {leave.supervisorAction === "approved" ? "✅ Acknowledged by supervisor" : "❌ Noted by supervisor"}
                    {leave.supervisorNote && ` — ${leave.supervisorNote}`}
                  </div>
                )}

                {leave.rejectionReason && (
                  <div className="mt-3 px-3 py-2 bg-red-50 rounded-lg border border-red-200 text-xs text-red-600">
                    <span className="font-semibold">Rejection reason: </span>{leave.rejectionReason}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
