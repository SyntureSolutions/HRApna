"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    FolderKanban, CheckSquare, AlertTriangle, Plus, Search, Filter,
    Edit2, Trash2, Eye, CheckCircle, XCircle, Users, User, Calendar,
    Clock, ChevronRight, Loader2, X, Save, Building2, DollarSign,
    MoreVertical, TrendingUp, Award, CalendarRange, RefreshCw,
    Briefcase, Tag, ArrowRight, ExternalLink, Star, ChevronDown, ListChecks
} from "lucide-react";
import { toast } from "sonner";
import { format, startOfWeek } from "date-fns";
import { useSession } from "@/context/SessionContext";

/* ─────────────────────────────────────────────
   Helper: status badge colours
───────────────────────────────────────────── */
const statusBadge = {
    Active:    "bg-emerald-50 text-emerald-700 border border-emerald-200",
    Completed: "bg-slate-100 text-slate-600 border border-slate-200",
    "On Hold": "bg-amber-50 text-amber-700 border border-amber-200",
    Pipeline:  "bg-violet-50 text-violet-700 border border-violet-200",
    Submitted: "bg-blue-50 text-blue-700 border border-blue-200",
    Approved:  "bg-emerald-50 text-emerald-700 border border-emerald-200",
    Rejected:  "bg-rose-50 text-rose-700 border border-rose-200",
    Draft:     "bg-slate-100 text-slate-500 border border-slate-200",
    Missing:   "bg-rose-50 text-rose-600 border border-rose-200",
};

/* ─────────────────────────────────────────────
   Avatar initials helper
───────────────────────────────────────────── */
function Avatar({ firstName = "", lastName = "", size = "sm" }) {
    const initials = `${firstName[0] || "?"}${lastName[0] || ""}`.toUpperCase();
    const sizes = { sm: "w-7 h-7 text-xs", md: "w-9 h-9 text-sm", lg: "w-11 h-11 text-base" };
    const colors = ["bg-indigo-500", "bg-violet-500", "bg-blue-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500"];
    const color = colors[(firstName.charCodeAt(0) || 0) % colors.length];
    return (
        <div className={`${sizes[size]} ${color} rounded-full flex items-center justify-center text-white font-bold shrink-0`}>
            {initials}
        </div>
    );
}

/* ─────────────────────────────────────────────
   Project Form Modal (Create / Edit)
───────────────────────────────────────────── */
function ProjectFormModal({ project, employees, onClose, onSave }) {
    const [form, setForm] = useState({
        name: project?.name || "",
        client: project?.client || "",
        description: project?.description || "",
        projectManager: project?.projectManager?._id || project?.projectManager || "",
        members: project?.members?.map(m => m._id || m) || [],
        startDate: project?.startDate ? format(new Date(project.startDate), "yyyy-MM-dd") : "",
        endDate: project?.endDate ? format(new Date(project.endDate), "yyyy-MM-dd") : "",
        status: project?.status || "Active",
        budget: project?.budget || "",
        currency: project?.currency || "INR",
        isInternal: project?.isInternal || false,
    });
    const [saving, setSaving] = useState(false);
    const [memberSearch, setMemberSearch] = useState("");

    const filteredEmployees = employees.filter(e => {
        const name = `${e.personalDetails?.firstName} ${e.personalDetails?.lastName}`.toLowerCase();
        return name.includes(memberSearch.toLowerCase());
    });

    const toggleMember = (id) => {
        setForm(f => ({
            ...f,
            members: f.members.includes(id) ? f.members.filter(m => m !== id) : [...f.members, id]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.client || !form.projectManager || !form.startDate) {
            toast.error("Please fill all required fields");
            return;
        }
        setSaving(true);
        try {
            const url = project ? `/api/tasks/projects/${project._id}` : "/api/tasks/projects";
            const method = project ? "PUT" : "POST";
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (data.success) {
                toast.success(`Project ${project ? "updated" : "created"} successfully!`);
                onSave(data.project);
            } else {
                toast.error(data.error || "Failed to save project");
            }
        } catch {
            toast.error("Network error");
        } finally {
            setSaving(false);
        }
    };

    const selectedPM = employees.find(e => e._id === form.projectManager);
    const selectedMembers = employees.filter(e => form.members.includes(e._id));

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)" }}>
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Modal Header */}
                <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <div>
                        <h2 className="text-xl font-black text-slate-900">{project ? "Edit Project" : "Create New Project"}</h2>
                        <p className="text-slate-500 text-sm mt-0.5">Set up your project with a manager and team members</p>
                    </div>
                    <button onClick={onClose} className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
                        <X className="w-4 h-4 text-slate-600" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Project Name *</label>
                            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-all"
                                placeholder="e.g. Website Redesign" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Client / Dept *</label>
                            <input value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-all"
                                placeholder="e.g. Acme Corp" required />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Description</label>
                            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                rows={2} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-all resize-none"
                                placeholder="Brief project description..." />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Start Date *</label>
                            <input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-all" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">End Date</label>
                            <input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-all" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Budget</label>
                            <div className="flex gap-2">
                                <select value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}
                                    className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none">
                                    {["INR", "USD", "EUR", "GBP"].map(c => <option key={c}>{c}</option>)}
                                </select>
                                <input type="number" value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
                                    className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-all"
                                    placeholder="0" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Status</label>
                            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500/20">
                                {["Active", "Pipeline", "On Hold", "Completed"].map(s => <option key={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Project Manager */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Project Manager *</label>
                        <select value={form.projectManager} onChange={e => setForm(f => ({ ...f, projectManager: e.target.value }))}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none" required>
                            <option value="">-- Select Project Manager --</option>
                            {employees.map(e => (
                                <option key={e._id} value={e._id}>
                                    {e.personalDetails?.firstName} {e.personalDetails?.lastName} ({e.employeeId || "—"})
                                </option>
                            ))}
                        </select>
                        {selectedPM && (
                            <div className="mt-2 flex items-center gap-2 px-3 py-2 bg-indigo-50 rounded-xl border border-indigo-100">
                                <Avatar firstName={selectedPM.personalDetails?.firstName} lastName={selectedPM.personalDetails?.lastName} size="sm" />
                                <span className="text-sm font-semibold text-indigo-700">{selectedPM.personalDetails?.firstName} {selectedPM.personalDetails?.lastName}</span>
                                <span className="ml-auto text-xs text-indigo-400 font-bold uppercase">PM</span>
                            </div>
                        )}
                    </div>

                    {/* Team Members */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Team Members ({form.members.length} selected)</label>
                        {selectedMembers.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                                {selectedMembers.map(m => (
                                    <div key={m._id} className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 rounded-lg border border-slate-200">
                                        <Avatar firstName={m.personalDetails?.firstName} lastName={m.personalDetails?.lastName} size="sm" />
                                        <span className="text-xs font-semibold text-slate-700">{m.personalDetails?.firstName}</span>
                                        <button type="button" onClick={() => toggleMember(m._id)} className="ml-1 text-slate-400 hover:text-rose-500 transition-colors">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input value={memberSearch} onChange={e => setMemberSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                placeholder="Search employees to add..." />
                        </div>
                        <div className="mt-2 max-h-40 overflow-y-auto rounded-xl border border-slate-100 divide-y divide-slate-50">
                            {filteredEmployees.map(e => {
                                const isSelected = form.members.includes(e._id);
                                return (
                                    <button key={e._id} type="button" onClick={() => toggleMember(e._id)}
                                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50 transition-colors ${isSelected ? "bg-indigo-50/50" : ""}`}>
                                        <Avatar firstName={e.personalDetails?.firstName} lastName={e.personalDetails?.lastName} size="sm" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-slate-800 truncate">{e.personalDetails?.firstName} {e.personalDetails?.lastName}</p>
                                            <p className="text-xs text-slate-400">{e.employeeId || "No ID"}</p>
                                        </div>
                                        {isSelected && <CheckCircle className="w-4 h-4 text-indigo-500 shrink-0" />}
                                    </button>
                                );
                            })}
                            {filteredEmployees.length === 0 && (
                                <p className="px-4 py-6 text-center text-sm text-slate-400">No employees found</p>
                            )}
                        </div>
                    </div>

                    {/* Internal toggle */}
                    <label className="flex items-center gap-3 cursor-pointer">
                        <div className={`relative w-10 h-6 rounded-full transition-colors ${form.isInternal ? "bg-indigo-500" : "bg-slate-200"}`}
                            onClick={() => setForm(f => ({ ...f, isInternal: !f.isInternal }))}>
                            <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isInternal ? "translate-x-4" : ""}`} />
                        </div>
                        <span className="text-sm font-semibold text-slate-700">Internal Project (non-billable)</span>
                    </label>
                </form>

                {/* Footer */}
                <div className="p-6 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
                    <button onClick={onClose} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors">
                        Cancel
                    </button>
                    <button onClick={handleSubmit} disabled={saving}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-sm hover:from-indigo-700 hover:to-violet-700 transition-all shadow-md shadow-indigo-200 disabled:opacity-60 flex items-center gap-2">
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {project ? "Save Changes" : "Create Project"}
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Timesheet Detail Modal (HR Review)
───────────────────────────────────────────── */
function TimesheetDetailModal({ timesheet, entries, onClose, onAction }) {
    const [adminNotes, setAdminNotes] = useState(timesheet?.adminNotes || "");
    const [loading, setLoading] = useState(false);

    const handleAction = async (status) => {
        setLoading(true);
        await onAction(timesheet._id, status, adminNotes);
        setLoading(false);
    };

    if (!timesheet) return null;

    const totalHours = entries.reduce((a, e) => a + (e.hours || 0), 0);
    const emp = timesheet.employee;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)" }}>
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <Avatar firstName={emp?.personalDetails?.firstName} lastName={emp?.personalDetails?.lastName} size="md" />
                        <div>
                            <h2 className="text-lg font-black text-slate-900">{emp?.personalDetails?.firstName} {emp?.personalDetails?.lastName}</h2>
                            <p className="text-slate-500 text-sm">Week of {format(new Date(timesheet.weekStartDate), "MMM dd, yyyy")}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusBadge[timesheet.status] || ""}`}>{timesheet.status}</span>
                        <button onClick={onClose} className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {/* Summary row */}
                    <div className="grid grid-cols-3 gap-4">
                        {[
                            { label: "Total Hours", value: `${totalHours}h`, icon: Clock, color: "text-indigo-600" },
                            { label: "Entries", value: entries.length, icon: ListChecks, color: "text-violet-600" },
                            { label: "Submitted", value: timesheet.submittedAt ? format(new Date(timesheet.submittedAt), "MMM dd") : "—", icon: Calendar, color: "text-emerald-600" },
                        ].map(({ label, value, icon: Icon, color }) => (
                            <div key={label} className="bg-slate-50 rounded-2xl p-4 text-center border border-slate-100">
                                <Icon className={`w-5 h-5 ${color} mx-auto mb-1`} />
                                <p className={`text-xl font-black ${color}`}>{value}</p>
                                <p className="text-xs text-slate-500 font-medium mt-0.5">{label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Entries table */}
                    <div className="rounded-2xl border border-slate-100 overflow-hidden">
                        <div className="bg-slate-50 px-4 py-2.5 grid grid-cols-4 gap-4 text-xs font-bold text-slate-500 uppercase tracking-widest">
                            <span>Project</span><span>Date</span><span>Hours</span><span>Notes</span>
                        </div>
                        {entries.length === 0 ? (
                            <div className="px-4 py-8 text-center text-slate-400 text-sm">No entries found</div>
                        ) : entries.map((entry, i) => (
                            <div key={i} className="px-4 py-3 grid grid-cols-4 gap-4 text-sm border-t border-slate-50 hover:bg-slate-50/50">
                                <span className="font-semibold text-slate-800 truncate">{entry.project?.name || "—"}</span>
                                <span className="text-slate-500">{entry.date ? format(new Date(entry.date), "EEE, MMM dd") : "—"}</span>
                                <span className="font-bold text-indigo-600">{entry.hours}h</span>
                                <span className="text-slate-500 truncate">{entry.description || "—"}</span>
                            </div>
                        ))}
                    </div>

                    {/* Admin Notes */}
                    {timesheet.status === "Submitted" && (
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Feedback / Notes (optional)</label>
                            <textarea value={adminNotes} onChange={e => setAdminNotes(e.target.value)} rows={2}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm resize-none focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                placeholder="Add a note for the employee..." />
                        </div>
                    )}
                    {timesheet.adminNotes && timesheet.status !== "Submitted" && (
                        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
                            <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-1">HR Notes</p>
                            <p className="text-sm text-amber-800">{timesheet.adminNotes}</p>
                        </div>
                    )}
                </div>

                {timesheet.status === "Submitted" && (
                    <div className="p-6 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
                        <button onClick={() => handleAction("Rejected")} disabled={loading}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 font-bold text-sm hover:bg-rose-100 transition-colors disabled:opacity-60">
                            <XCircle className="w-4 h-4" /> Reject
                        </button>
                        <button onClick={() => handleAction("Approved")} disabled={loading}
                            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white font-bold text-sm hover:from-emerald-600 hover:to-teal-600 shadow-md shadow-emerald-200 transition-all disabled:opacity-60">
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                            Approve
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Tab: Projects
───────────────────────────────────────────── */
function ProjectsTab({ projects, employees, onRefresh }) {
    const [showForm, setShowForm] = useState(false);
    const [editProject, setEditProject] = useState(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [deleting, setDeleting] = useState(null);

    const filtered = projects.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.client.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === "All" || p.status === statusFilter;
        return matchSearch && matchStatus;
    });

    const handleDelete = async (id) => {
        if (!confirm("Delete this project? Timesheet entries linked to it will remain but the project will be removed.")) return;
        setDeleting(id);
        try {
            const res = await fetch(`/api/tasks/projects/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (data.success) { toast.success("Project deleted"); onRefresh(); }
            else toast.error(data.error);
        } catch { toast.error("Failed to delete"); }
        finally { setDeleting(null); }
    };

    const handleSave = (saved) => {
        setShowForm(false);
        setEditProject(null);
        onRefresh();
    };

    const pmName = (p) => `${p.projectManager?.personalDetails?.firstName || ""} ${p.projectManager?.personalDetails?.lastName || ""}`.trim() || "Unassigned";

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none" />
                </div>
                <div className="flex items-center gap-2">
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                        className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold outline-none">
                        {["All", "Active", "Pipeline", "On Hold", "Completed"].map(s => <option key={s}>{s}</option>)}
                    </select>
                    <button onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-sm hover:from-indigo-700 hover:to-violet-700 shadow-md shadow-indigo-200 transition-all whitespace-nowrap">
                        <Plus className="w-4 h-4" /> New Project
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: "Total", value: projects.length, color: "from-slate-500 to-slate-700" },
                    { label: "Active", value: projects.filter(p => p.status === "Active").length, color: "from-emerald-500 to-teal-600" },
                    { label: "Pipeline", value: projects.filter(p => p.status === "Pipeline").length, color: "from-violet-500 to-indigo-600" },
                    { label: "On Hold", value: projects.filter(p => p.status === "On Hold").length, color: "from-amber-500 to-orange-600" },
                ].map(({ label, value, color }) => (
                    <div key={label} className={`bg-gradient-to-br ${color} text-white rounded-2xl p-4`}>
                        <p className="text-3xl font-black">{value}</p>
                        <p className="text-xs font-bold opacity-80 mt-0.5 uppercase tracking-widest">{label}</p>
                    </div>
                ))}
            </div>

            {/* Project Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map(p => (
                    <div key={p._id} className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden group">
                        <div className="p-5 space-y-4">
                            {/* Card Top */}
                            <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${statusBadge[p.status] || "bg-slate-100 text-slate-600"}`}>
                                            {p.status}
                                        </span>
                                        {p.isInternal && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-500">Internal</span>}
                                    </div>
                                    <h3 className="font-black text-slate-900 text-base truncate">{p.name}</h3>
                                    <p className="text-xs text-slate-400 font-medium truncate flex items-center gap-1 mt-0.5">
                                        <Building2 className="w-3 h-3" />{p.client}
                                    </p>
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => { setEditProject(p); setShowForm(true); }}
                                        className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-indigo-100 hover:text-indigo-600 transition-colors">
                                        <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button onClick={() => handleDelete(p._id)} disabled={deleting === p._id}
                                        className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-rose-100 hover:text-rose-600 transition-colors">
                                        {deleting === p._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                                    </button>
                                </div>
                            </div>

                            {/* PM Row */}
                            <div className="flex items-center gap-2 p-3 bg-indigo-50/60 rounded-xl border border-indigo-100/80">
                                <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">
                                    <Star className="w-3 h-3 text-indigo-600" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Project Manager</p>
                                    <p className="text-xs font-bold text-indigo-800 truncate">{pmName(p)}</p>
                                </div>
                            </div>

                            {/* Team */}
                            <div className="flex items-center justify-between">
                                <div className="flex -space-x-2">
                                    {(p.members || []).slice(0, 5).map((m, i) => (
                                        <div key={i} title={`${m.personalDetails?.firstName} ${m.personalDetails?.lastName}`}
                                            className="w-7 h-7 rounded-full border-2 border-white overflow-hidden">
                                            <Avatar firstName={m.personalDetails?.firstName} lastName={m.personalDetails?.lastName} size="sm" />
                                        </div>
                                    ))}
                                    {(p.members || []).length > 5 && (
                                        <div className="w-7 h-7 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">
                                            +{p.members.length - 5}
                                        </div>
                                    )}
                                </div>
                                <span className="text-xs text-slate-400 font-medium">{(p.members || []).length} members</span>
                            </div>

                            {/* Dates */}
                            {p.startDate && (
                                <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>{format(new Date(p.startDate), "MMM dd, yyyy")}</span>
                                    {p.endDate && <><ArrowRight className="w-3 h-3" /><span>{format(new Date(p.endDate), "MMM dd, yyyy")}</span></>}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {filtered.length === 0 && (
                    <div className="md:col-span-2 xl:col-span-3 flex flex-col items-center justify-center py-20 text-slate-400">
                        <FolderKanban className="w-12 h-12 mb-3 opacity-30" />
                        <p className="font-semibold">No projects found</p>
                        <p className="text-sm mt-1">Create your first project to get started</p>
                    </div>
                )}
            </div>

            {(showForm || editProject) && (
                <ProjectFormModal
                    project={editProject}
                    employees={employees}
                    onClose={() => { setShowForm(false); setEditProject(null); }}
                    onSave={handleSave}
                />
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────
   Tab: Approvals
───────────────────────────────────────────── */
function ApprovalsTab({ user }) {
    const [timesheets, setTimesheets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("Submitted");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [entries, setEntries] = useState([]);
    const [loadingDetail, setLoadingDetail] = useState(false);

    const fetchTimesheets = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/tasks/timesheets?status=${statusFilter}`);
            const data = await res.json();
            if (data.success) setTimesheets(data.timesheets || []);
        } catch { toast.error("Failed to load timesheets"); }
        finally { setLoading(false); }
    }, [statusFilter]);

    useEffect(() => { fetchTimesheets(); }, [fetchTimesheets]);

    const openDetail = async (ts) => {
        setLoadingDetail(true);
        try {
            const res = await fetch(`/api/tasks/timesheets?employeeId=${ts.employee?._id}&weekStartDate=${ts.weekStartDate}`);
            const data = await res.json();
            if (data.success) { setEntries(data.entries || []); setSelected(ts); }
        } catch { toast.error("Failed to load entries"); }
        finally { setLoadingDetail(false); }
    };

    const handleAction = async (id, status, adminNotes) => {
        try {
            const res = await fetch(`/api/tasks/timesheets/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status, adminNotes, approvedBy: user?._id })
            });
            const data = await res.json();
            if (data.success) {
                toast.success(`Timesheet ${status}`);
                setSelected(null);
                fetchTimesheets();
            } else toast.error(data.error);
        } catch { toast.error("Action failed"); }
    };

    const filtered = timesheets.filter(t => {
        const name = `${t.employee?.personalDetails?.firstName} ${t.employee?.personalDetails?.lastName}`.toLowerCase();
        return name.includes(search.toLowerCase());
    });

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search employee..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none" />
                </div>
                <div className="flex items-center gap-2">
                    {["Submitted", "Approved", "Rejected", "Draft"].map(s => (
                        <button key={s} onClick={() => setStatusFilter(s)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${statusFilter === s
                                ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                                : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300"}`}>
                            {s === "Submitted" ? "Pending" : s}
                        </button>
                    ))}
                    <button onClick={fetchTimesheets} className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:border-indigo-300 transition-colors">
                        <RefreshCw className="w-4 h-4 text-slate-500" />
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-24">
                    <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
                    <p className="text-slate-400 font-medium">Loading timesheets...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filtered.map(ts => (
                        <div key={ts._id} className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden">
                            <div className="p-5 space-y-4">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <Avatar firstName={ts.employee?.personalDetails?.firstName} lastName={ts.employee?.personalDetails?.lastName} size="md" />
                                        <div>
                                            <p className="font-bold text-slate-900">{ts.employee?.personalDetails?.firstName} {ts.employee?.personalDetails?.lastName}</p>
                                            <p className="text-xs text-slate-400">{ts.employee?.employeeId || "—"}</p>
                                        </div>
                                    </div>
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${statusBadge[ts.status] || ""}`}>{ts.status}</span>
                                </div>
                                <div className="flex items-center justify-between py-3 border-y border-slate-50">
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Week Starting</p>
                                        <p className="text-sm font-bold text-slate-700">{format(new Date(ts.weekStartDate), "MMM dd, yyyy")}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Hours</p>
                                        <p className="text-xl font-black text-indigo-600">{ts.totalHours}<span className="text-xs font-medium text-slate-400 ml-0.5">hrs</span></p>
                                    </div>
                                </div>
                                <button onClick={() => openDetail(ts)} disabled={loadingDetail}
                                    className="w-full py-2.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 border border-slate-100 hover:border-indigo-200">
                                    {loadingDetail ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
                                    Review Details
                                </button>
                            </div>
                        </div>
                    ))}
                    {filtered.length === 0 && (
                        <div className="md:col-span-2 xl:col-span-3 flex flex-col items-center justify-center py-20 text-slate-400">
                            <CheckSquare className="w-12 h-12 mb-3 opacity-30" />
                            <p className="font-semibold">No {statusFilter.toLowerCase()} timesheets</p>
                        </div>
                    )}
                </div>
            )}

            {selected && (
                <TimesheetDetailModal
                    timesheet={selected}
                    entries={entries}
                    onClose={() => setSelected(null)}
                    onAction={handleAction}
                />
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────
   Tab: Missing Timesheets
───────────────────────────────────────────── */
function MissingTab() {
    const [missingEmployees, setMissingEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const weekStart = format(startOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd");

    const fetchMissing = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/tasks/timesheets?status=Missing&weekStartDate=${weekStart}`);
            const data = await res.json();
            if (data.success) setMissingEmployees(data.missingEmployees || []);
        } catch { toast.error("Failed to load"); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchMissing(); }, []);

    const filtered = missingEmployees.filter(e => {
        const name = `${e.personalDetails?.firstName} ${e.personalDetails?.lastName}`.toLowerCase();
        return name.includes(search.toLowerCase());
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3 flex-1">
                    <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                        <p className="font-bold text-rose-800">Missing Timesheets — Week of {format(new Date(weekStart), "MMM dd, yyyy")}</p>
                        <p className="text-sm text-rose-600 mt-0.5">{missingEmployees.length} active employee(s) have not submitted their timesheet for this week.</p>
                    </div>
                </div>
            </div>
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search employee..."
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none" />
            </div>

            {loading ? (
                <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 text-indigo-600 animate-spin" /></div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                    <div className="grid grid-cols-3 px-5 py-3 bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100">
                        <span>Employee</span><span>Employee ID</span><span className="text-right">Status</span>
                    </div>
                    {filtered.map(e => (
                        <div key={e._id} className="grid grid-cols-3 px-5 py-3.5 border-b border-slate-50 hover:bg-rose-50/30 transition-colors items-center">
                            <div className="flex items-center gap-3">
                                <Avatar firstName={e.personalDetails?.firstName} lastName={e.personalDetails?.lastName} size="sm" />
                                <span className="font-semibold text-slate-800 text-sm">{e.personalDetails?.firstName} {e.personalDetails?.lastName}</span>
                            </div>
                            <span className="text-sm text-slate-500">{e.employeeId || "—"}</span>
                            <span className="text-right">
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${statusBadge.Missing}`}>Not Submitted</span>
                            </span>
                        </div>
                    ))}
                    {filtered.length === 0 && (
                        <div className="py-16 text-center text-slate-400">
                            <CheckCircle className="w-10 h-10 mx-auto mb-2 text-emerald-400 opacity-50" />
                            <p className="font-semibold">All employees have submitted!</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────
   Root Component
───────────────────────────────────────────── */
export default function TimesheetHR() {
    const { user } = useSession();
    const [activeTab, setActiveTab] = useState("projects");
    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loadingInit, setLoadingInit] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            const [projRes, empRes] = await Promise.all([
                fetch("/api/tasks/projects"),
                fetch("/api/payroll/employees?limit=500&status=Active")
            ]);
            const projData = await projRes.json();
            const empData = await empRes.json();
            if (projData.success) setProjects(projData.projects);
            // employees API returns { employees: [...] } (no success flag)
            if (empData.employees) setEmployees(empData.employees);
        } catch (e) { toast.error("Failed to load data"); }
        finally { setLoadingInit(false); }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const tabs = [
        { id: "projects", label: "Projects", icon: FolderKanban },
        { id: "approvals", label: "Approvals", icon: CheckSquare },
        { id: "missing", label: "Missing", icon: AlertTriangle },
    ];

    if (loadingInit) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-3">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
                <p className="text-slate-400 font-medium">Loading Timesheet Management...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                                <Clock className="w-5 h-5 text-white" />
                            </div>
                            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Timesheet Management</h1>
                        </div>
                        <p className="text-slate-500 font-medium ml-13">Create projects, manage teams, and review employee time logs</p>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-500">
                        <div className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-semibold">
                            Week of {format(startOfWeek(new Date(), { weekStartsOn: 1 }), "MMM dd, yyyy")}
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-1 bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-1.5 w-fit shadow-sm">
                    {tabs.map(({ id, label, icon: Icon }) => (
                        <button key={id} onClick={() => setActiveTab(id)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === id
                                ? "bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200"
                                : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"}`}>
                            <Icon className="w-4 h-4" />
                            {label}
                            {id === "missing" && <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div>
                    {activeTab === "projects" && <ProjectsTab projects={projects} employees={employees} onRefresh={fetchData} />}
                    {activeTab === "approvals" && <ApprovalsTab user={user} />}
                    {activeTab === "missing" && <MissingTab />}
                </div>
            </div>
        </div>
    );
}
