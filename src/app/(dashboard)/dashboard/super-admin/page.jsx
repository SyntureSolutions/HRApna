"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Building2, Users, CheckCircle, XCircle, Clock, Search,
  Eye, MoreVertical, ChevronDown, RefreshCw, Shield,
  TrendingUp, AlertCircle, Ban, Power, Upload, Plus
} from "lucide-react";
import * as XLSX from "xlsx";
import toast from "react-hot-toast";

const STATUS_CONFIG = {
  PENDING_APPROVAL: { label: "Pending Approval", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/30", dot: "bg-amber-400" },
  ACTIVE: { label: "Active", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30", dot: "bg-emerald-400" },
  INACTIVE: { label: "Inactive", color: "text-slate-400", bg: "bg-slate-500/10 border-slate-500/30", dot: "bg-slate-400" },
  REJECTED: { label: "Rejected", color: "text-red-400", bg: "bg-red-500/10 border-red-500/30", dot: "bg-red-400" },
  SUSPENDED: { label: "Suspended", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/30", dot: "bg-orange-400" },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.INACTIVE;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${cfg.bg} ${cfg.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export default function SuperAdminDashboard() {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("PENDING_APPROVAL");
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [modal, setModal] = useState(null); // { type: "approve"|"reject"|"action", orgId }
  const [rejectionReason, setRejectionReason] = useState("");
  const [stats, setStats] = useState({ total: 0, active: 0, pending: 0, rejected: 0 });
  const fileRef = useRef(null);
  const [uploadingOrgs, setUploadingOrgs] = useState(false);

  const fetchOrgs = useCallback(async (status = "") => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      const res = await fetch(`/api/admin/organizations?${params}`);
      const data = await res.json();
      setOrgs(data.organizations || []);
    } catch { }
    setLoading(false);
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const statuses = ["ACTIVE", "PENDING_APPROVAL", "REJECTED", ""];
      const results = await Promise.all(
        statuses.map((s) => fetch(`/api/admin/organizations?${s ? `status=${s}` : ""}`).then((r) => r.json()))
      );
      setStats({
        total: results[3].total || 0,
        active: results[0].total || 0,
        pending: results[1].total || 0,
        rejected: results[2].total || 0,
      });
    } catch { }
  }, []);

  useEffect(() => {
    fetchStats();
    fetchOrgs(filter);
  }, [filter, fetchOrgs, fetchStats]);

  const handleBulkUploadOrgs = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingOrgs(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const wb = XLSX.read(evt.target.result, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws, { defval: "" });

        if (!data.length) {
          toast.error("Excel file is empty");
          return;
        }

        const formatted = data.map(row => {
          const norm = {};
          Object.keys(row).forEach(k => { norm[k.toLowerCase().replace(/\s+/g, "")] = row[k]; });
          return {
            name: norm.orgname || norm.organizationname || norm.companyname || "",
            adminName: norm.adminname || "",
            adminEmail: norm.adminemail || norm.email || "",
            industry: norm.industry || "",
            location: norm.location || "",
            establishedYear: norm.establishedyear || norm.estdate || "",
            phone: norm.phone || "",
          };
        }).filter(r => r.name && r.adminEmail);

        const res = await fetch("/api/admin/bulk-upload-orgs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ organizations: formatted }),
        });
        const result = await res.json();
        
        if (result.success) {
          if (result.created > 0) {
            toast.success(`Successfully created ${result.created} organizations!`);
          }
          if (result.errors?.length > 0) {
            toast.error(`${result.skipped || result.errors.length} skipped. ${result.errors[0].reason}`);
            console.log("Upload Errors:", result.errors);
          } else if (result.created === 0) {
            toast.error("No organizations were created. Please check your data.");
          }
          fetchOrgs(filter);
          fetchStats();
        } else {
          toast.error(result.message || "Failed to upload organizations");
        }
      } catch (err) {
        toast.error("Failed to parse Excel file");
      }
      setUploadingOrgs(false);
      e.target.value = null; // reset
    };
    reader.readAsBinaryString(file);
  };

  const downloadOrgTemplate = () => {
    const templateData = [
      {
        "Organization Name": "TechCorp Inc",
        "Admin Name": "John Doe",
        "Admin Email": "admin@techcorp.com",
        "Industry": "Technology",
        "Location": "New York",
        "Est Date": "2020",
        "Phone": "1234567890"
      }
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Organizations");
    XLSX.writeFile(wb, "Organizations_Bulk_Upload_Template.xlsx");
  };

  const handleAction = async (orgId, action, extra = {}) => {
    setActionLoading(orgId + action);
    try {
      const res = await fetch(`/api/admin/organizations/${orgId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...extra }),
      });
      const data = await res.json();
      if (res.ok) {
        fetchOrgs(filter);
        fetchStats();
        setModal(null);
        setRejectionReason("");
      } else {
        alert(data.message || "Action failed");
      }
    } catch {
      alert("Network error");
    }
    setActionLoading(null);
  };

  const filteredOrgs = orgs.filter((o) =>
    !search ||
    o.companyName?.toLowerCase().includes(search.toLowerCase()) ||
    o.email?.toLowerCase().includes(search.toLowerCase())
  );

  const statCards = [
    { label: "Total Organizations", value: stats.total, icon: Building2, color: "from-blue-500 to-blue-600" },
    { label: "Active", value: stats.active, icon: CheckCircle, color: "from-emerald-500 to-emerald-600" },
    { label: "Pending Approval", value: stats.pending, icon: Clock, color: "from-amber-500 to-amber-600" },
    { label: "Rejected", value: stats.rejected, icon: XCircle, color: "from-red-500 to-red-600" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center border border-indigo-200">
            <Shield className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Super Admin Dashboard</h1>
            <p className="text-slate-500 text-sm">Organization Management & Platform Control</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input type="file" accept=".xlsx,.csv" className="hidden" ref={fileRef} onChange={handleBulkUploadOrgs} />
          <button
            onClick={downloadOrgTemplate}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 px-4 py-2 rounded-lg text-sm text-slate-700 font-medium shadow-sm transition"
          >
            <Upload className="w-4 h-4" /> Template
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploadingOrgs}
            className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition"
          >
            <Upload className="w-4 h-4" /> {uploadingOrgs ? "Uploading..." : "Import Orgs Excel"}
          </button>
          <button
            onClick={() => { fetchOrgs(filter); fetchStats(); }}
            className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5">
            <div className={`w-10 h-10 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center mb-3 shadow-sm`}>
              <card.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{card.value}</p>
            <p className="text-slate-500 text-sm mt-0.5 font-medium">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Filters + Search */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by company name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl pl-10 pr-4 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["PENDING_APPROVAL", "ACTIVE", "REJECTED", "INACTIVE", "SUSPENDED", ""].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition whitespace-nowrap ${
                filter === s
                  ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {s || "All"}
            </button>
          ))}
        </div>
      </div>

      {/* Organizations Table */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">
            Organizations <span className="text-slate-500 font-medium">({filteredOrgs.length})</span>
          </h2>
        </div>

        {loading ? (
          <div className="p-16 text-center text-slate-500">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-3 opacity-40 text-indigo-600" />
            Loading organizations...
          </div>
        ) : filteredOrgs.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
            No organizations found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500 text-xs font-semibold uppercase tracking-wider bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-6 py-3">Company</th>
                  <th className="text-left px-6 py-3">Contact</th>
                  <th className="text-left px-6 py-3">Industry</th>
                  <th className="text-left px-6 py-3">Size</th>
                  <th className="text-left px-6 py-3">Status</th>
                  <th className="text-left px-6 py-3">Submitted</th>
                  <th className="text-left px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredOrgs.map((org) => (
                  <tr key={org._id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">{org.companyName}</p>
                      <p className="text-slate-500 text-xs">{org.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-slate-700 font-medium">{org.contactPerson}</p>
                      <p className="text-slate-500 text-xs">{org.mobile}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{org.industry || "—"}</td>
                    <td className="px-6 py-4 text-slate-600">{org.companySize}</td>
                    <td className="px-6 py-4"><StatusBadge status={org.status} /></td>
                    <td className="px-6 py-4 text-slate-500 text-xs font-medium">
                      {org.createdAt ? new Date(org.createdAt).toLocaleDateString("en-IN") : "—"}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {org.status === "PENDING_APPROVAL" && (
                          <>
                            <button
                              onClick={() => handleAction(org._id, "approve")}
                              disabled={!!actionLoading}
                              className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 disabled:opacity-60 text-emerald-700 font-semibold text-xs px-3 py-1.5 rounded-lg transition"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              Approve
                            </button>
                            <button
                              onClick={() => setModal({ type: "reject", orgId: org._id, name: org.companyName })}
                              className="flex items-center gap-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-semibold text-xs px-3 py-1.5 rounded-lg transition"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Reject
                            </button>
                          </>
                        )}
                        {org.status === "ACTIVE" && (
                          <button
                            onClick={() => handleAction(org._id, "deactivate")}
                            disabled={!!actionLoading}
                            className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-semibold text-xs px-3 py-1.5 rounded-lg transition"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            Deactivate
                          </button>
                        )}
                        {(org.status === "INACTIVE" || org.status === "SUSPENDED") && (
                          <button
                            onClick={() => handleAction(org._id, "activate")}
                            disabled={!!actionLoading}
                            className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-semibold text-xs px-3 py-1.5 rounded-lg transition"
                          >
                            <Power className="w-3.5 h-3.5" />
                            Activate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Rejection Modal */}
      {modal?.type === "reject" && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-slate-900 font-bold text-lg mb-2">Reject Organization</h3>
            <p className="text-slate-600 text-sm mb-4">
              Rejecting <span className="text-slate-900 font-bold">{modal.name}</span>. Please provide a reason.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Incomplete documentation, Invalid GST number..."
              rows={4}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 text-sm placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => { setModal(null); setRejectionReason(""); }}
                className="flex-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-2 rounded-xl text-sm transition shadow-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAction(modal.orgId, "reject", { rejectionReason })}
                disabled={!rejectionReason.trim() || !!actionLoading}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white shadow-sm py-2 rounded-xl text-sm font-bold transition"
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
