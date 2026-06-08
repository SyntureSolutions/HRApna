"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Clock, CheckCircle, Loader2, RefreshCw, Plus, XCircle } from "lucide-react";
import Link from "next/link";

const STATUS_CONFIG = {
  Pending_Supervisor: { label: "Pending Supervisor", color: "text-amber-600 bg-amber-50 border-amber-200" },
  Pending_HR: { label: "Pending HR Approval", color: "text-blue-600 bg-blue-50 border-blue-200" },
  Approved: { label: "Approved", color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
  Rejected: { label: "Rejected", color: "text-red-600 bg-red-50 border-red-200" },
  Pending: { label: "Pending", color: "text-amber-600 bg-amber-50 border-amber-200" },
};

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${config.color}`}>
      {config.label}
    </span>
  );
}

export default function MyOvertimePage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/overtime?limit=50");
      const data = await res.json();
      setRequests(data.requests || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Overtime Requests</h1>
          <p className="text-slate-500 text-sm mt-0.5">Track your overtime submissions and their approval status.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchRequests} className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 px-4 py-2 rounded-xl text-sm text-slate-600 transition shadow-sm">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <Link
            href="/dashboard/ess/overtime/request"
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition shadow-md"
          >
            <Plus className="w-4 h-4" /> New Request
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-slate-300" /></div>
      ) : requests.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-16 text-center">
          <Clock className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <h3 className="text-slate-700 font-semibold text-lg">No overtime requests yet</h3>
          <p className="text-slate-400 text-sm mt-1">Submit an overtime request to get started.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100">
            {requests.map((req) => (
              <div key={req._id} className="px-6 py-5 hover:bg-slate-50 transition">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-semibold text-slate-800 text-sm">
                        {new Date(req.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="text-slate-500 text-xs">
                      <span className="font-medium text-slate-600">{req.hours} hrs</span> overtime
                    </p>
                    {req.reason && (
                      <p className="text-slate-400 text-xs mt-1 italic">"{req.reason}"</p>
                    )}
                  </div>
                  <div className="text-xs text-slate-400">
                    {new Date(req.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </div>
                </div>
                {req.rejectionReason && (
                  <div className="mt-2 px-3 py-2 bg-red-50 rounded-lg border border-red-200 text-xs text-red-600">
                    <span className="font-semibold">Rejected: </span>{req.rejectionReason}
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
