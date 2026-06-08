"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "@/context/SessionContext";
import {
  Users, Clock, CheckCircle, XCircle, AlertCircle, Calendar,
  UserCheck, ChevronRight, MoreHorizontal, Loader2, RefreshCw,
  FileCheck, FileX, ClipboardList, Target, Activity
} from "lucide-react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const STATUS_COLOR = {
  Pending_Supervisor: "text-amber-600 bg-amber-50 border-amber-200",
  Pending_HR: "text-blue-600 bg-blue-50 border-blue-200",
  Approved: "text-emerald-600 bg-emerald-50 border-emerald-200",
  Rejected: "text-red-600 bg-red-50 border-red-200",
  PENDING_SUPERVISOR: "text-amber-600 bg-amber-50 border-amber-200",
  PENDING_HR: "text-blue-600 bg-blue-50 border-blue-200",
  APPROVED: "text-emerald-600 bg-emerald-50 border-emerald-200",
  REJECTED: "text-red-600 bg-red-50 border-red-200",
};

function Badge({ status, label }) {
  const cls = STATUS_COLOR[status] || "text-slate-600 bg-slate-50 border-slate-200";
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${cls}`}>
      {label || status}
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

  const isPending = item.supervisorAction === "Pending_Optional" || ["Pending_Supervisor", "PENDING_SUPERVISOR"].includes(item.status);

  if (!isPending) {
    return <Badge status={item.status} label={item.status.replace(/_/g, " ")} />;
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

export default function SupervisorDashboard() {
  const { user } = useSession();
  const [leaveQueue, setLeaveQueue] = useState([]);
  const [overtimeQueue, setOvertimeQueue] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const fetches = [
        fetch("/api/leave/applications?status=Pending_Supervisor&limit=20").then(r => r.json()).catch(() => ({})),
        fetch("/api/overtime?status=Pending_Supervisor&limit=20").then(r => r.json()).catch(() => ({}))
      ];
      
      if (user?.id) {
        fetches.push(fetch(`/api/supervisor/dashboard/summary?supervisorId=${user.id}`).then(r => r.json()).catch(() => ({})));
      }

      const results = await Promise.all(fetches);
      const [leaveData, overtimeData, summaryData] = results;
      
      setLeaveQueue(leaveData?.applications || leaveData?.leaves || []);
      setOvertimeQueue(overtimeData?.requests || []);
      if (summaryData?.success) {
        setSummary(summaryData.data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { 
    if (user) fetchData(); 
  }, [fetchData, user]);

  const handleAction = async (id, action, type) => {
    try {
      const url = type === "leave"
        ? `/api/leave/applications/${id}/action`
        : `/api/overtime/${id}/action`;
      await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      fetchData();
    } catch { }
  };

  const pendingCount = leaveQueue.length + overtimeQueue.length;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Supervisor Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Overview of your team's performance, attendance, and pending tasks.
            {pendingCount > 0 && (
              <span className="ml-2 bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">
                {pendingCount} pending
              </span>
            )}
          </p>
        </div>
        <button onClick={fetchData} className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 px-4 py-2 rounded-xl text-sm text-slate-600 transition shadow-sm">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white shadow-sm border border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Team Members</CardTitle>
            <Users className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{summary?.teamSize || 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Pending Goal Approvals</CardTitle>
            <Target className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{summary?.pendingGoalApprovals || 0}</div>
            <p className="text-xs text-slate-500 mt-1">Requires your review</p>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Team Attendance Requests</CardTitle>
            <Activity className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{pendingCount}</div>
            <p className="text-xs text-slate-500 mt-1">Leaves and Overtime</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4 text-slate-800">Direct Reports</h2>
        {summary?.teamMembers?.length > 0 ? (
          <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b">
                  <th className="p-4 font-semibold text-slate-600">Employee Name</th>
                  <th className="p-4 font-semibold text-slate-600">Designation</th>
                  <th className="p-4 font-semibold text-slate-600">Today's Attendance</th>
                  <th className="p-4 font-semibold text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.teamMembers.map((emp) => (
                  <tr key={emp._id} className="border-b last:border-0 hover:bg-slate-50">
                    <td className="p-4 font-medium text-slate-800 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                        {emp.personalDetails?.firstName?.[0] || "?"}
                      </div>
                      <div>
                        {emp.personalDetails?.firstName} {emp.personalDetails?.lastName}
                        <div className="text-xs text-slate-500">{emp.employeeId}</div>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600">{emp.jobDetails?.designation || "N/A"}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        emp.attendanceStatus === 'Present' ? 'bg-emerald-100 text-emerald-700' :
                        emp.attendanceStatus === 'Absent' ? 'bg-red-100 text-red-700' :
                        emp.attendanceStatus === 'Leave' ? 'bg-blue-100 text-blue-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {emp.attendanceStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        emp.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {emp.status || 'Active'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 bg-slate-50 border rounded-lg text-center text-slate-500">
            {loading ? "Loading team data..." : "No team members assigned to you currently."}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Leave Applications */}
        <div id="leaves" className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full scroll-mt-24">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-500" />
            <h2 className="font-bold text-slate-900">Leave Approvals</h2>
            <span className="text-slate-400 text-sm font-normal">({leaveQueue.length})</span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[400px]">
            {loading ? (
              <div className="p-12 text-center text-slate-400"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
            ) : leaveQueue.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <FileCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm font-medium">No pending leave approvals</p>
                <p className="text-xs mt-1 text-slate-300">New leave requests from your team will appear here.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {leaveQueue.map((leave) => (
                  <div key={leave._id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-700 font-bold text-sm">
                          {leave.employee?.personalDetails?.firstName?.[0] || "?"}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 text-sm">
                            {leave.employee?.personalDetails
                              ? `${leave.employee.personalDetails.firstName} ${leave.employee.personalDetails.lastName}`
                              : "Employee"}
                          </p>
                          <p className="text-slate-500 text-xs">
                            {leave.leaveType} · {new Date(leave.startDate).toLocaleDateString("en-IN")} to {new Date(leave.endDate).toLocaleDateString("en-IN")} · {leave.totalDays} day(s)
                          </p>
                          {leave.reason && <p className="text-slate-400 text-xs mt-0.5 truncate max-w-[200px]">"{leave.reason}"</p>}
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

        {/* Overtime Requests */}
        <div id="overtime" className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full scroll-mt-24">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Clock className="w-5 h-5 text-violet-500" />
            <h2 className="font-bold text-slate-900">Overtime Approvals</h2>
            <span className="text-slate-400 text-sm font-normal">({overtimeQueue.length})</span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[400px]">
            {loading ? (
              <div className="p-12 text-center text-slate-400"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
            ) : overtimeQueue.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <FileCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm font-medium">No pending overtime approvals</p>
                <p className="text-xs mt-1 text-slate-300">New overtime requests from your team will appear here.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {overtimeQueue.map((req) => (
                  <div key={req._id} className="px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-9 h-9 bg-violet-100 rounded-xl flex items-center justify-center text-violet-700 font-bold text-sm">
                        {req.employee?.personalDetails?.firstName?.[0] || "?"}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 text-sm">
                          {req.employee?.personalDetails
                            ? `${req.employee.personalDetails.firstName} ${req.employee.personalDetails.lastName}`
                            : req.employee?.employeeId || "Employee"}
                        </p>
                        <p className="text-slate-500 text-xs">
                          {new Date(req.date).toLocaleDateString("en-IN")} · {req.hours} hours
                        </p>
                        {req.reason && <p className="text-slate-400 text-xs mt-0.5 truncate max-w-[200px]">"{req.reason}"</p>}
                      </div>
                    </div>
                    <ActionButtons item={req} type="overtime" onAction={handleAction} />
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
