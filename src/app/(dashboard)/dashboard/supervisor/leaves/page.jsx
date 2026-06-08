"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "@/context/SessionContext";
import { Calendar, CheckCircle, XCircle, Loader2, RefreshCw, FileCheck } from "lucide-react";
import Link from "next/link";

function ActionButtons({ item, type, onAction }) {
  const [acting, setActing] = useState(false);

  const handle = async (action) => {
    setActing(true);
    await onAction(item._id, action, type);
    setActing(false);
  };

  const isPending = item.supervisorAction === "Pending_Optional" || ["Pending_Supervisor", "PENDING_SUPERVISOR"].includes(item.status);

  if (!isPending) {
    return (
      <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${
        item.status === 'Approved' ? 'text-emerald-600 bg-emerald-50 border-emerald-200' :
        item.status === 'Rejected' ? 'text-red-600 bg-red-50 border-red-200' :
        'text-blue-600 bg-blue-50 border-blue-200'
      }`}>
        {item.status.replace(/_/g, " ")}
      </span>
    );
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={() => handle("approve")}
        disabled={acting}
        className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs px-3 py-1.5 rounded-lg transition"
      >
        {acting ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
        Approve
      </button>
      <button
        onClick={() => handle("reject")}
        disabled={acting}
        className="flex items-center gap-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs px-3 py-1.5 rounded-lg transition"
      >
        <XCircle className="w-3 h-3" />
        Reject
      </button>
    </div>
  );
}

export default function SupervisorLeavesPage() {
  const { user } = useSession();
  const [leaveQueue, setLeaveQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/leave/applications?status=Pending_Supervisor&limit=50");
      const data = await r.json();
      setLeaveQueue(data.applications || []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => { 
    if (user) fetchData(); 
  }, [fetchData, user]);

  const handleAction = async (id, action, type) => {
    try {
      await fetch(`/api/leave/applications/${id}/action`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      fetchData();
    } catch { }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leave Management</h1>
          <p className="text-slate-500 text-sm mt-0.5">Approve or reject leave requests from your team members.</p>
        </div>
        <button onClick={fetchData} className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 px-4 py-2 rounded-xl text-sm text-slate-600 transition shadow-sm">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-[500px]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2 bg-slate-50">
          <Calendar className="w-5 h-5 text-indigo-500" />
          <h2 className="font-bold text-slate-900">Pending Leave Approvals</h2>
          <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-0.5 rounded-full">
            {leaveQueue.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-slate-300" /></div>
          ) : leaveQueue.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <FileCheck className="w-12 h-12 mx-auto mb-4 opacity-40 text-indigo-500" />
              <p className="text-lg font-medium text-slate-600">All caught up!</p>
              <p className="text-sm mt-1 text-slate-400">No pending leave approvals for your team.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {leaveQueue.map((leave) => (
                <div key={leave._id} className="px-6 py-5 hover:bg-slate-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-lg border-2 border-white shadow-sm">
                        {leave.employee?.personalDetails?.firstName?.[0] || "?"}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-base">
                          {leave.employee?.personalDetails
                            ? `${leave.employee.personalDetails.firstName} ${leave.employee.personalDetails.lastName}`
                            : "Employee"}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-medium border border-slate-200">
                            {leave.leaveType} Leave
                          </span>
                          <span className="text-slate-500 text-xs font-medium">
                            {new Date(leave.startDate).toLocaleDateString("en-IN", {day: 'numeric', month: 'short', year: 'numeric'})} 
                            {leave.startDate !== leave.endDate && ` to ${new Date(leave.endDate).toLocaleDateString("en-IN", {day: 'numeric', month: 'short', year: 'numeric'})}`}
                          </span>
                          <span className="text-slate-400 text-xs font-semibold px-1.5 py-0.5 bg-slate-50 rounded">
                            {leave.totalDays} day(s)
                          </span>
                        </div>
                        {leave.reason && (
                          <p className="text-slate-500 text-sm mt-2 italic bg-white border border-slate-100 p-2 rounded-lg inline-block w-full max-w-lg">
                            "{leave.reason}"
                          </p>
                        )}
                      </div>
                    </div>
                    <ActionButtons item={leave} type="leave" onAction={handleAction} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
