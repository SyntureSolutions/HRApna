"use client";

import { useState, useEffect, useCallback } from "react";
import {
  UserCheck, Search, Filter, RefreshCw, Eye, CheckCircle,
  XCircle, Clock, ChevronRight, User, Mail, Phone,
  Building2, Briefcase, Calendar, FileText, CreditCard, MapPin
} from "lucide-react";

const STAGE_CONFIG = {
  kyc_pending:   { label: "KYC Pending",   color: "text-slate-400",   bg: "bg-slate-500/10 border-slate-500/30" },
  kyc_submitted: { label: "KYC Submitted",  color: "text-amber-400",   bg: "bg-amber-500/10 border-amber-500/30" },
  kyc_verified:  { label: "KYC Verified",   color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30" },
  completed:     { label: "Completed",       color: "text-blue-400",    bg: "bg-blue-500/10 border-blue-500/30" },
};

function StageBadge({ stage }) {
  const cfg = STAGE_CONFIG[stage] || STAGE_CONFIG.kyc_pending;
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${cfg.bg} ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}

function KYCDetailModal({ employee, onClose, onVerify, onReject, loading }) {
  if (!employee) return null;
  const od = employee.onboardingData || {};

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
          <div>
            <h3 className="font-bold text-white text-lg">
              {employee.personalDetails?.firstName} {employee.personalDetails?.lastName}
            </h3>
            <p className="text-slate-400 text-sm">{employee.employeeId} · {employee.jobDetails?.designation}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition p-2 rounded-lg hover:bg-slate-800">
            <XCircle className="w-5 h-5" />
          </button>
        </div>

        {/* KYC Data */}
        <div className="p-6 space-y-5">
          {/* Personal */}
          <section>
            <h4 className="text-slate-300 font-semibold text-sm mb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-purple-400" /> Personal Details
            </h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Email", value: employee.personalDetails?.email },
                { label: "Phone", value: employee.personalDetails?.phone },
                { label: "Department", value: employee.jobDetails?.department },
                { label: "Date of Joining", value: employee.personalDetails?.dateOfJoining ? new Date(employee.personalDetails.dateOfJoining).toLocaleDateString("en-IN") : "—" },
              ].map(({ label, value }) => (
                <div key={label} className="bg-slate-800 rounded-xl p-3">
                  <p className="text-slate-500 text-xs">{label}</p>
                  <p className="text-white text-sm font-medium mt-0.5">{value || "—"}</p>
                </div>
              ))}
            </div>
          </section>

          {/* KYC */}
          {od.submittedAt && (
            <>
              <section>
                <h4 className="text-slate-300 font-semibold text-sm mb-3 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-blue-400" /> KYC Details
                  <span className="text-xs text-slate-500 font-normal">Submitted {new Date(od.submittedAt).toLocaleDateString("en-IN")}</span>
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "PAN Number", value: od.panNumber },
                    { label: "Aadhaar Number", value: od.aadharNumber ? od.aadharNumber.replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3") : "—" },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-slate-800 rounded-xl p-3">
                      <p className="text-slate-500 text-xs">{label}</p>
                      <p className="text-white text-sm font-medium mt-0.5 font-mono">{value || "—"}</p>
                    </div>
                  ))}
                </div>
              </section>

              {od.permanentAddress?.city && (
                <section>
                  <h4 className="text-slate-300 font-semibold text-sm mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" /> Permanent Address
                  </h4>
                  <div className="bg-slate-800 rounded-xl p-3 text-sm text-white">
                    {[od.permanentAddress.street, od.permanentAddress.city, od.permanentAddress.state, od.permanentAddress.zipCode].filter(Boolean).join(", ")}
                  </div>
                </section>
              )}

              {od.bankDetails?.accountNumber && (
                <section>
                  <h4 className="text-slate-300 font-semibold text-sm mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-amber-400" /> Bank Details
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Account Number", value: od.bankDetails.accountNumber },
                      { label: "Bank Name", value: od.bankDetails.bankName },
                      { label: "IFSC Code", value: od.bankDetails.ifscCode },
                      { label: "Branch", value: od.bankDetails.branch },
                    ].map(({ label, value }) => (
                      <div key={label} className="bg-slate-800 rounded-xl p-3">
                        <p className="text-slate-500 text-xs">{label}</p>
                        <p className="text-white text-sm font-medium mt-0.5">{value || "—"}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {od.emergencyContact?.name && (
                <section>
                  <h4 className="text-slate-300 font-semibold text-sm mb-3 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-red-400" /> Emergency Contact
                  </h4>
                  <div className="bg-slate-800 rounded-xl p-3 text-sm">
                    <p className="text-white font-medium">{od.emergencyContact.name}</p>
                    <p className="text-slate-400">{od.emergencyContact.relationship} · {od.emergencyContact.phone}</p>
                  </div>
                </section>
              )}
            </>
          )}

          {!od.submittedAt && (
            <div className="text-center py-8 text-slate-500">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>Candidate has not submitted KYC data yet.</p>
            </div>
          )}
        </div>

        {/* Actions */}
        {employee.onboardingStage === "kyc_submitted" && (
          <div className="px-6 py-4 border-t border-slate-800 flex gap-3">
            <button
              onClick={() => onReject(employee._id)}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 py-2.5 rounded-xl text-sm font-medium transition"
            >
              <XCircle className="w-4 h-4" /> Request Re-submission
            </button>
            <button
              onClick={() => onVerify(employee._id)}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold transition"
            >
              <CheckCircle className="w-4 h-4" /> Verify & Activate
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HRVerificationQueuePage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("kyc_submitted");
  const [selectedEmp, setSelectedEmp] = useState(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: "PRE_ONBOARDING", limit: "100" });
      const res = await fetch(`/api/hr/employees?${params}`);
      const data = await res.json();
      setEmployees(data.employees || []);
    } catch { }
    setLoading(false);
  }, []);

  const fetchDetail = async (empId) => {
    try {
      const res = await fetch(`/api/hr/employees/${empId}`);
      const data = await res.json();
      setSelectedEmp(data.employee || null);
    } catch { }
  };

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const handleVerify = async (empId) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/hr/employees/${empId}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify" }),
      });
      const data = await res.json();
      if (res.ok) {
        setSelectedEmp(null);
        fetchEmployees();
        alert(`✅ ${data.message}`);
      } else {
        alert(data.message || "Verification failed");
      }
    } catch {
      alert("Network error");
    }
    setActionLoading(false);
  };

  const handleReject = async (empId) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/hr/employees/${empId}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject" }),
      });
      const data = await res.json();
      if (res.ok) {
        setSelectedEmp(null);
        fetchEmployees();
      } else {
        alert(data.message || "Failed");
      }
    } catch {
      alert("Network error");
    }
    setActionLoading(false);
  };

  const filtered = employees.filter((e) => {
    const name = `${e.personalDetails?.firstName} ${e.personalDetails?.lastName}`.toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase()) || e.personalDetails?.email?.toLowerCase().includes(search.toLowerCase()) || e.employeeId?.toLowerCase().includes(search.toLowerCase());
    const matchStage = !stageFilter || e.onboardingStage === stageFilter;
    return matchSearch && matchStage;
  });

  const pending = employees.filter((e) => e.onboardingStage === "kyc_submitted").length;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* KYC Detail Modal */}
      {selectedEmp && (
        <KYCDetailModal
          employee={selectedEmp}
          onClose={() => setSelectedEmp(null)}
          onVerify={handleVerify}
          onReject={handleReject}
          loading={actionLoading}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-900/30">
            <UserCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Onboarding Verification Queue</h1>
            <p className="text-slate-500 text-sm">
              Review and verify employee KYC submissions
              {pending > 0 && <span className="ml-2 bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full">{pending} awaiting review</span>}
            </p>
          </div>
        </div>
        <button onClick={fetchEmployees} className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 px-4 py-2 rounded-xl text-sm text-slate-600 transition shadow-sm">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "KYC Pending", stage: "kyc_pending", color: "text-slate-600", bg: "bg-slate-50", border: "border-slate-200" },
          { label: "KYC Submitted", stage: "kyc_submitted", color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" },
          { label: "Verified", stage: "kyc_verified", color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200" },
          { label: "Completed", stage: "completed", color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200" },
        ].map((s) => (
          <button
            key={s.stage}
            onClick={() => setStageFilter(s.stage === stageFilter ? "" : s.stage)}
            className={`${s.bg} border ${s.border} rounded-2xl p-4 text-left transition hover:shadow-sm ${stageFilter === s.stage ? "ring-2 ring-offset-1 ring-indigo-400" : ""}`}
          >
            <p className={`text-2xl font-bold ${s.color}`}>
              {employees.filter((e) => e.onboardingStage === s.stage).length}
            </p>
            <p className={`text-sm ${s.color} opacity-80 mt-0.5`}>{s.label}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or employee ID..."
          className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 shadow-sm"
        />
      </div>

      {/* Employee List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-16 text-center text-slate-400">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-3 opacity-40" />
            Loading employees...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            <UserCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No employees found</p>
            <p className="text-sm mt-1">Try adjusting the filter</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((emp) => (
              <div
                key={emp._id}
                className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition cursor-pointer"
                onClick={() => fetchDetail(emp._id)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center text-indigo-600 font-bold text-sm">
                    {emp.personalDetails?.firstName?.[0]}{emp.personalDetails?.lastName?.[0]}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">
                      {emp.personalDetails?.firstName} {emp.personalDetails?.lastName}
                    </p>
                    <p className="text-slate-500 text-xs">{emp.employeeId} · {emp.personalDetails?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right text-sm hidden md:block">
                    <p className="text-slate-700">{emp.jobDetails?.department}</p>
                    <p className="text-slate-400 text-xs">{emp.jobDetails?.designation}</p>
                  </div>
                  <StageBadge stage={emp.onboardingStage} />
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
