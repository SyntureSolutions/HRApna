"use client";

import { useState, useEffect } from "react";
import {
  UserCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Eye,
  FileText,
  Building2,
  Calendar,
  CreditCard,
  User,
  Phone,
  Mail,
  Check,
  X,
  Loader2,
  ExternalLink,
  ShieldCheck,
  } from "lucide-react";
import toast from "react-hot-toast";
import { format } from "date-fns";

export default function SelfOnboardingApprovals() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [customEmpId, setCustomEmpId] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [salaryBreakdown, setSalaryBreakdown] = useState({
    ctc: 600000,
    grossSalary: 50000,
    basicSalary: 25000,
    hra: 10000,
    specialAllowance: 15000,
    pf: 1800,
    pt: 200,
    totalDeductions: 2000,
    netSalary: 48000,
  });

  const handleCtcChange = (val) => {
    const annual = Number(val) || 0;
    const gross = annual > 0 ? Math.round(annual / 12) : 0;
    const basic = Math.round(gross * 0.5);
    const hra = Math.round(basic * 0.4);
    const special = Math.max(0, gross - (basic + hra));
    const pt = 200;
    const pf = basic > 0 ? Math.round(Math.min(basic, 15000) * 0.12) : 0;
    const totalDeductions = pf + pt;
    const net = Math.max(0, gross - totalDeductions);

    setSalaryBreakdown({
      ctc: val,
      grossSalary: gross,
      basicSalary: basic,
      hra: hra,
      specialAllowance: special,
      pf: pf,
      pt: pt,
      totalDeductions: totalDeductions,
      netSalary: net,
    });
  };

  const handleComponentChange = (field, val) => {
    setSalaryBreakdown((prev) => {
      const updated = { ...prev, [field]: Number(val) || 0 };
      const gross = (Number(updated.basicSalary) || 0) + (Number(updated.hra) || 0) + (Number(updated.specialAllowance) || 0);
      const deductions = (Number(updated.pf) || 0) + (Number(updated.pt) || 0);
      const net = Math.max(0, gross - deductions);
      return {
        ...updated,
        grossSalary: gross,
        totalDeductions: deductions,
        netSalary: net,
      };
    });
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/hr/onboarding/requests");
      const data = await res.json();
      if (data.success) {
        setRequests(data.requests || []);
      } else {
        toast.error(data.error || "Failed to load requests");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading onboarding requests");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;
    setProcessing(true);
    try {
      const res = await fetch("/api/hr/onboarding/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedRequest._id,
          action: "approve",
          customEmployeeId: customEmpId || undefined,
          salaryBreakdown
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "Employee approved and activated!");
        setSelectedRequest(null);
        setCustomEmpId("");
        fetchRequests();
      } else {
        toast.error(data.message || "Approval failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during approval");
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;
    setProcessing(true);
    try {
      const res = await fetch("/api/hr/onboarding/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedRequest._id,
          action: "reject",
          remark: rejectReason,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Application rejected.");
        setShowRejectModal(false);
        setSelectedRequest(null);
        setRejectReason("");
        fetchRequests();
      } else {
        toast.error(data.message || "Rejection failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during rejection");
    } finally {
      setProcessing(false);
    }
  };

  const filteredRequests = requests.filter((r) => {
    const s = search.toLowerCase();
    return (
      r.name?.toLowerCase().includes(s) ||
      r.email?.toLowerCase().includes(s) ||
      r.provisionalId?.toLowerCase().includes(s) ||
      r.department?.toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header Stat Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900">Self-Onboarding Registrations</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
              {requests.length} Pending Verification
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Review self-submitted personal details, bank accounts, and KYC document proofs.
          </p>
        </div>

        <button
          onClick={fetchRequests}
          disabled={loading}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition flex items-center gap-1.5 self-start sm:self-center"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Refresh List"}
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, or application ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
      </div>

      {/* Table or Empty State */}
      {loading ? (
        <div className="p-16 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-medium">Fetching self-onboarding applications...</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-2xl border border-dashed border-slate-200 space-y-3">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
            <UserCheck className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm">No Pending Self-Registrations</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            All submitted candidate profiles have been reviewed. Share the registration link{" "}
            <span className="font-mono text-indigo-600 font-bold">/self-onboard</span> with new candidates.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="py-3 px-5">Application ID</th>
                <th className="py-3 px-5">Candidate Name</th>
                <th className="py-3 px-5">Department & Role</th>
                <th className="py-3 px-5">Contact Info</th>
                <th className="py-3 px-5">Attached Docs</th>
                <th className="py-3 px-5">Submitted Date</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredRequests.map((req) => (
                <tr key={req._id} className="hover:bg-indigo-50/20 transition">
                  <td className="py-3.5 px-5 font-mono font-bold text-indigo-600">
                    {req.provisionalId}
                  </td>
                  <td className="py-3.5 px-5">
                    <p className="font-bold text-slate-900">{req.name}</p>
                    <p className="text-[10px] text-slate-400">{req.organizationName}</p>
                  </td>
                  <td className="py-3.5 px-5">
                    <p className="font-medium text-slate-800">{req.designation}</p>
                    <p className="text-[10px] text-slate-400">{req.department} • {req.employeeType}</p>
                  </td>
                  <td className="py-3.5 px-5">
                    <p className="text-slate-700">{req.email}</p>
                    <p className="text-[10px] text-slate-400">{req.phone}</p>
                  </td>
                  <td className="py-3.5 px-5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-700">
                      <FileText className="w-3 h-3 text-slate-400" />
                      {req.documents?.length || 0} proofs
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-slate-500">
                    {req.createdAt ? format(new Date(req.createdAt), "dd MMM yyyy, hh:mm a") : "—"}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      onClick={() => {
                        setSelectedRequest(req);
                        setCustomEmpId("");
                      }}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition shadow-sm inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" /> Review & Verify
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review & Verify Drawer / Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    Review Application: {selectedRequest.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    Ref ID: {selectedRequest.provisionalId} • Submitted on {selectedRequest.createdAt ? format(new Date(selectedRequest.createdAt), "dd MMM yyyy") : "Recently"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 space-y-6">
              {/* Top Quick Profile */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Candidate</span>
                  <p className="font-extrabold text-slate-900 text-sm">{selectedRequest.name}</p>
                  <p className="text-xs text-slate-600">{selectedRequest.email}</p>
                  <p className="text-xs text-slate-600">{selectedRequest.phone}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Applied Role</span>
                  <p className="font-extrabold text-slate-900 text-sm">{selectedRequest.designation}</p>
                  <p className="text-xs text-slate-600">{selectedRequest.department}</p>
                  <p className="text-xs text-slate-600">Expected Joining: {selectedRequest.joiningDate ? format(new Date(selectedRequest.joiningDate), "dd MMM yyyy") : "N/A"}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statutory KYC</span>
                  <p className="text-xs text-slate-700"><span className="text-slate-400">PAN:</span> <span className="font-mono font-bold text-slate-900">{selectedRequest.panNumber || "—"}</span></p>
                  <p className="text-xs text-slate-700"><span className="text-slate-400">Aadhaar:</span> <span className="font-mono text-slate-900">{selectedRequest.aadharNumber || "—"}</span></p>
                  <p className="text-xs text-slate-700"><span className="text-slate-400">UAN:</span> <span className="font-mono text-slate-900">{selectedRequest.uanNumber || "None"}</span></p>
                </div>
              </div>

              {/* Bank Details Strip */}
              <div className="p-4 rounded-2xl bg-indigo-50/40 border border-indigo-100">
                <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-2">Disbursement Bank Account</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px]">Bank Name</span>
                    <p className="font-bold text-slate-800">{selectedRequest.bankAccount?.bankName || "—"}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px]">Account Number</span>
                    <p className="font-mono font-bold text-slate-800">{selectedRequest.bankAccount?.accountNumber || "—"}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px]">IFSC Code</span>
                    <p className="font-mono font-bold text-slate-800">{selectedRequest.bankAccount?.ifscCode || "—"}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px]">Branch</span>
                    <p className="font-medium text-slate-800">{selectedRequest.bankAccount?.branch || "Main Branch"}</p>
                  </div>
                </div>
              </div>

              {/* Uploaded Documents Gallery */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Uploaded Document Proofs ({selectedRequest.documents?.length || 0})
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedRequest.documents?.map((doc, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3 hover:bg-indigo-50/20 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-indigo-600 shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{doc.category || doc.name}</p>
                          <p className="text-[10px] text-slate-500 font-mono truncate max-w-[200px]">{doc.name}</p>
                        </div>
                      </div>

                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold rounded-lg text-xs transition flex items-center gap-1 shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-indigo-600" /> Preview
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              
              {/* Salary Breakdown (Offer Letter) */}
              <div className="p-5 rounded-2xl bg-indigo-50/40 border border-indigo-100 space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider">
                    Salary Breakdown (Offer Letter Compensation)
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Configure salary components. This will be officially assigned and emailed to the candidate.
                  </p>
                </div>

                {/* Annual CTC Input */}
                <div className="p-3.5 bg-white border border-indigo-200 rounded-xl">
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Annual CTC (Cost to Company in ₹) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">₹</span>
                    <input
                      type="number"
                      placeholder="e.g. 600000"
                      value={salaryBreakdown.ctc}
                      onChange={(e) => handleCtcChange(e.target.value)}
                      className="w-full pl-7 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                {/* Component Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Basic / Mo (₹)</label>
                    <input
                      type="number"
                      value={salaryBreakdown.basicSalary}
                      onChange={(e) => handleComponentChange('basicSalary', e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">HRA / Mo (₹)</label>
                    <input
                      type="number"
                      value={salaryBreakdown.hra}
                      onChange={(e) => handleComponentChange('hra', e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Special / Mo (₹)</label>
                    <input
                      type="number"
                      value={salaryBreakdown.specialAllowance}
                      onChange={(e) => handleComponentChange('specialAllowance', e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                    />
                  </div>
                </div>

                {/* Deductions & Net */}
                <div className="p-3 bg-slate-900 text-white rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Net Monthly In-Hand (Approx)</span>
                    <span className="font-bold text-emerald-400 text-sm font-mono">
                      ₹{Number(salaryBreakdown.netSalary).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px]">Gross / Mo</span>
                    <span className="font-semibold text-white font-mono">
                      ₹{Number(salaryBreakdown.grossSalary).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Official Employee ID Assignment Box */}
              <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-3">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                    Official Employee ID Assignment
                  </h4>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Leave blank to auto-generate (e.g. EMP0042) or enter custom ID"
                      value={customEmpId}
                      onChange={(e) => setCustomEmpId(e.target.value.toUpperCase())}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Auto-generation will pick the next sequential ID in format <span className="font-mono font-bold">EMP0001</span>.
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-6 border-t border-slate-200 bg-slate-50 rounded-b-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowRejectModal(true)}
                disabled={processing}
                className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5"
              >
                <X className="w-4 h-4" /> Reject / Invalidate
              </button>

              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  disabled={processing}
                  className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApprove}
                  disabled={processing}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-2 shadow-lg shadow-emerald-100 disabled:opacity-50"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Verifying...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" /> Approve & Activate Profile
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Confirmation Prompt */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="font-bold text-slate-900 text-base">Reject Application</h3>
            <p className="text-xs text-slate-500">
              Please enter a brief remark or reason for rejecting this candidate's self-onboarding.
            </p>
            <textarea
              rows={3}
              placeholder="e.g. Unclear document scans or mismatch in PAN name..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-rose-500/20"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleReject}
                disabled={processing}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 rounded-xl hover:bg-rose-700 transition"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

