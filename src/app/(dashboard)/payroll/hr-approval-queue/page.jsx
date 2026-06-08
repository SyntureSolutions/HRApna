"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Calendar, Clock, CheckCircle, XCircle, FileCheck,
  UserCheck, Loader2, RefreshCw, ClipboardList
} from "lucide-react";
import Link from "next/link";

const STATUS_COLOR = {
  Pending_HR: "text-blue-600 bg-blue-50 border-blue-200",
  PENDING_HR: "text-blue-600 bg-blue-50 border-blue-200",
};

function Badge({ status, label }) {
  const cls = STATUS_COLOR[status] || "text-slate-600 bg-slate-50 border-slate-200";
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${cls}`}>
      {label || status.replace(/_/g, " ")}
    </span>
  );
}

function ActionButtons({ item, type, onAction, loading }) {
  const [acting, setActing] = useState(false);

  const handle = async (action) => {
    setActing(true);
    await onAction(item._id, action, type);
    setActing(false);
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={() => handle("approve")}
        disabled={acting || loading}
        className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs px-3 py-1.5 rounded-lg transition"
      >
        {acting ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
        Approve
      </button>
      <button
        onClick={() => handle("reject")}
        disabled={acting || loading}
        className="flex items-center gap-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs px-3 py-1.5 rounded-lg transition"
      >
        <XCircle className="w-3 h-3" />
        Reject
      </button>
    </div>
  );
}

export default function HRApprovalQueue() {
  const [leaveQueue, setLeaveQueue] = useState([]);
  const [correctionQueue, setCorrectionQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [leaveRes, correctionRes] = await Promise.all([
        fetch("/api/leave/applications?status=Pending_HR&limit=50"),
        fetch("/api/attendance/correction?status=PENDING_HR&limit=50"),
      ]);
      const [leaveData, correctionData] = await Promise.all([leaveRes.json(), correctionRes.json()]);
      setLeaveQueue(leaveData.applications || leaveData.leaves || []);
      setCorrectionQueue(correctionData.corrections || []);
    } catch { }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAction = async (id, action, type) => {
    try {
      const url = type === "leave"
        ? `/api/leave/applications/${id}/action`
        : `/api/attendance/correction/${id}`;
      await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      fetchData();
    } catch { }
  };

  const pendingCount = leaveQueue.length + correctionQueue.length;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">HR Approval Queue</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Final review for leave and attendance corrections (Supervisor Approved)
          </p>
        </div>
        <button onClick={fetchData} className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 px-4 py-2 rounded-xl text-sm text-slate-600 transition shadow-sm">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leaves */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-500" />
            <h2 className="font-bold text-slate-900">Leave Requests</h2>
            <span className="text-slate-400 text-sm font-normal">({leaveQueue.length})</span>
          </div>
          <div className="p-0 flex-1 overflow-y-auto max-h-[600px]">
            {loading ? (
               <div className="p-12 text-center text-slate-400"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
            ) : leaveQueue.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <FileCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No leave requests pending HR approval</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {leaveQueue.map((leave) => (
                  <div key={leave._id} className="px-6 py-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium text-slate-900 text-sm">
                            {leave.employee?.personalDetails?.firstName} {leave.employee?.personalDetails?.lastName}
                            </p>
                            <p className="text-slate-500 text-xs">
                            {leave.leaveType} · {new Date(leave.startDate).toLocaleDateString()} to {new Date(leave.endDate).toLocaleDateString()} ({leave.totalDays} days)
                            </p>
                            {leave.reason && <p className="text-slate-400 text-xs mt-0.5 truncate max-w-xs">"{leave.reason}"</p>}
                        </div>
                        <Badge status={leave.status} />
                    </div>
                    <div className="flex justify-end">
                        <ActionButtons item={leave} type="leave" onAction={handleAction} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Corrections */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-violet-500" />
            <h2 className="font-bold text-slate-900">Attendance Corrections</h2>
            <span className="text-slate-400 text-sm font-normal">({correctionQueue.length})</span>
          </div>
          <div className="p-0 flex-1 overflow-y-auto max-h-[600px]">
            {loading ? (
               <div className="p-12 text-center text-slate-400"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
            ) : correctionQueue.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <FileCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No correction requests pending HR approval</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {correctionQueue.map((req) => (
                  <div key={req._id} className="px-6 py-4 flex flex-col gap-3">
                     <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium text-slate-900 text-sm">
                            {req.employeeId?.personalDetails?.firstName} {req.employeeId?.personalDetails?.lastName}
                            </p>
                            <p className="text-slate-500 text-xs">
                            {new Date(req.attendanceDate).toLocaleDateString()} 
                            {req.requestedIn && ` · In: ${req.requestedIn}`}
                            {req.requestedOut && ` · Out: ${req.requestedOut}`}
                            </p>
                            {req.reason && <p className="text-slate-400 text-xs mt-0.5 truncate max-w-xs">"{req.reason}"</p>}
                        </div>
                        <Badge status={req.status} />
                    </div>
                    <div className="flex justify-end">
                        <ActionButtons item={req} type="correction" onAction={handleAction} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
