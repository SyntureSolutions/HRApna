"use client";

import { useState, useEffect, useCallback } from "react";
import {
  User, Calendar, Clock, CheckCircle, XCircle,
  Building2, Briefcase, IdCard, Mail, Phone, MapPin,
  Plus, Loader2, RefreshCw, ChevronRight
} from "lucide-react";
import Link from "next/link";

const STATUS_CONFIG = {
  Pending_HR:         { label: "Pending HR Approval", color: "text-blue-600 bg-blue-50 border-blue-200" },
  Pending_Supervisor: { label: "Pending Supervisor",  color: "text-amber-600 bg-amber-50 border-amber-200" },
  Approved:           { label: "Approved",            color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
  Rejected:           { label: "Rejected",            color: "text-red-600 bg-red-50 border-red-200" },
  Cancelled:          { label: "Cancelled",           color: "text-slate-500 bg-slate-50 border-slate-200" },
  Pending:            { label: "Pending",             color: "text-amber-600 bg-amber-50 border-amber-200" },
};

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${config.color}`}>
      {config.label}
    </span>
  );
}

function ProfileCard({ profile, loading }) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 animate-pulse">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-slate-200 rounded-full" />
          <div className="space-y-2">
            <div className="h-5 w-40 bg-slate-200 rounded" />
            <div className="h-3 w-28 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 bg-slate-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const initials = `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase() || "E";

  return (
    <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-2xl shadow-lg p-6 text-white">
      <div className="flex items-center gap-4 mb-5">
        <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-2xl font-bold border-2 border-white/30">
          {initials}
        </div>
        <div>
          <h2 className="text-xl font-bold">{profile.firstName} {profile.lastName}</h2>
          <p className="text-indigo-200 text-sm">{profile.designation || "Employee"}</p>
        </div>
        <span className={`ml-auto px-3 py-1 rounded-full text-xs font-bold ${profile.status === "Active" ? "bg-emerald-400/20 text-emerald-100 border border-emerald-300/30" : "bg-red-400/20 text-red-100"}`}>
          {profile.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <InfoChip icon={IdCard} label="Employee ID" value={profile.employeeId} />
        <InfoChip icon={Building2} label="Organization" value={profile.organizationName || "—"} />
        <InfoChip icon={Briefcase} label="Department" value={profile.department || "—"} />
        <InfoChip icon={Mail} label="Email" value={profile.email || "—"} truncate />
      </div>
    </div>
  );
}

function InfoChip({ icon: Icon, label, value, truncate }) {
  return (
    <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2.5">
      <div className="flex items-center gap-1.5 mb-0.5">
        <Icon className="w-3 h-3 text-indigo-200" />
        <span className="text-indigo-200 text-xs">{label}</span>
      </div>
      <p className={`text-white text-sm font-semibold ${truncate ? "truncate" : ""}`}>{value || "—"}</p>
    </div>
  );
}

export default function ESSDashboard() {
  const [loading, setLoading]       = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profile, setProfile]       = useState(null);
  const [leaves, setLeaves]         = useState([]);
  const [corrections, setCorrections] = useState([]);

  const fetchProfile = useCallback(async () => {
    setProfileLoading(true);
    try {
      const res = await fetch("/api/ess/profile");
      const data = await res.json();
      if (data.success) setProfile(data.profile);
    } catch (e) { console.error(e); }
    setProfileLoading(false);
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [leavesRes, correctionsRes] = await Promise.all([
        fetch("/api/leave/applications?limit=5"),
        fetch("/api/attendance/correction?limit=5"),
      ]);
      const leavesData = await leavesRes.json();
      setLeaves(leavesData.applications || leavesData.leaves || []);

      const corrData = await correctionsRes.json();
      setCorrections(corrData.corrections || []);
    } catch { }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProfile();
    fetchData();
  }, [fetchProfile, fetchData]);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <button
          onClick={() => { fetchProfile(); fetchData(); }}
          className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 px-4 py-2 rounded-xl text-sm text-slate-600 transition shadow-sm"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Profile Card */}
      <ProfileCard profile={profile} loading={profileLoading} />

      {/* Quick actions row */}
      <div className="grid grid-cols-2 gap-4">
        <Link
          href="/dashboard/ess/leave/request"
          className="flex items-center justify-between bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 px-5 py-4 rounded-xl text-sm font-semibold text-slate-700 hover:text-indigo-700 transition shadow-sm group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-100 group-hover:bg-indigo-200 rounded-lg flex items-center justify-center transition">
              <Calendar className="w-4 h-4 text-indigo-600" />
            </div>
            Request Leave
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition" />
        </Link>
        <Link
          href="/dashboard/ess/attendance/correction"
          className="flex items-center justify-between bg-white border border-slate-200 hover:border-violet-300 hover:bg-violet-50 px-5 py-4 rounded-xl text-sm font-semibold text-slate-700 hover:text-violet-700 transition shadow-sm group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-violet-100 group-hover:bg-violet-200 rounded-lg flex items-center justify-center transition">
              <Clock className="w-4 h-4 text-violet-600" />
            </div>
            Attendance Correction
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-violet-500 transition" />
        </Link>
      </div>

      {/* Leave & Correction panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leaves */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-500" />
              <h2 className="font-bold text-slate-900">Recent Leave Requests</h2>
            </div>
            <Link href="/dashboard/ess/leave" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
              View All <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex-1">
            {loading ? (
              <div className="p-10 text-center text-slate-400"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
            ) : leaves.length === 0 ? (
              <div className="p-10 text-center">
                <Calendar className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">No leave requests yet</p>
                <Link href="/dashboard/ess/leave/request" className="text-indigo-500 text-xs mt-1 hover:underline inline-block">
                  + Submit your first request
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {leaves.map((leave) => (
                  <div key={leave._id} className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-50 transition">
                    <div>
                      <p className="font-medium text-slate-800 text-sm">{leave.leaveType} Leave</p>
                      <p className="text-slate-400 text-xs mt-0.5">
                        {new Date(leave.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        {" → "}
                        {new Date(leave.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        <span className="ml-1">({leave.totalDays}d)</span>
                      </p>
                    </div>
                    <StatusBadge status={leave.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Corrections */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-violet-500" />
              <h2 className="font-bold text-slate-900">Attendance Corrections</h2>
            </div>
            <Link href="/dashboard/ess/attendance" className="text-sm text-violet-600 hover:text-violet-700 font-medium flex items-center gap-1">
              View All <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex-1">
            {loading ? (
              <div className="p-10 text-center text-slate-400"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
            ) : corrections.length === 0 ? (
              <div className="p-10 text-center">
                <Clock className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">No correction requests yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {corrections.map((corr) => (
                  <div key={corr._id} className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-50 transition">
                    <div>
                      <p className="font-medium text-slate-800 text-sm">
                        {new Date(corr.attendanceDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                      <p className="text-slate-400 text-xs mt-0.5">
                        {corr.requestedIn && `In: ${corr.requestedIn}`}
                        {corr.requestedOut && ` · Out: ${corr.requestedOut}`}
                      </p>
                    </div>
                    <StatusBadge status={corr.status} />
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
