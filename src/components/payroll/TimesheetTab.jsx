"use client";

import React, { useState, useEffect } from "react";
import { format, startOfWeek, endOfWeek, addDays, isSameDay, isWeekend } from "date-fns";
import {
  Plus, Save, Send, Loader2, Calendar as CalendarIcon,
  Trash2, ChevronLeft, ChevronRight, Briefcase, Clock,
  CheckCircle2, AlertCircle, Info, Users
} from "lucide-react";
import { toast } from "sonner";

// ─── Status Config ────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  Draft:     { cls: "bg-slate-100 text-slate-600 border-slate-200",    label: "Draft" },
  Submitted: { cls: "bg-amber-100 text-amber-700 border-amber-200",    label: "Submitted" },
  Approved:  { cls: "bg-emerald-100 text-emerald-700 border-emerald-200", label: "Approved" },
  Rejected:  { cls: "bg-rose-100 text-rose-700 border-rose-200",       label: "Rejected" },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Draft;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wide ${cfg.cls}`}>
      {status === "Approved" && <CheckCircle2 className="w-3 h-3" />}
      {status === "Rejected" && <AlertCircle className="w-3 h-3" />}
      {cfg.label}
    </span>
  );
}

function HourInput({ value, onChange, disabled, isToday, isWeekendDay }) {
  const filled = parseFloat(value) > 0;
  return (
    <input
      type="number"
      min="0"
      max="24"
      step="0.5"
      disabled={disabled}
      value={value || ""}
      onChange={e => onChange(e.target.value)}
      placeholder="–"
      className={`
        w-full text-center text-sm font-semibold rounded-xl border px-1 py-2.5 outline-none transition-all
        ${disabled
          ? "bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed"
          : isWeekendDay
          ? "bg-orange-50 border-orange-100 focus:ring-2 focus:ring-orange-300 focus:border-orange-400 text-slate-700"
          : isToday
          ? "bg-indigo-50 border-indigo-200 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-indigo-700"
          : "bg-white border-slate-200 hover:border-indigo-300 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 text-slate-700"
        }
        ${filled && !disabled ? "border-indigo-300 bg-indigo-50/60" : ""}
      `}
    />
  );
}

function ProjectBadge({ project }) {
  if (!project) return null;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-100 text-xs font-medium">
      <Briefcase className="w-3 h-3 flex-shrink-0" />
      {project.name}
    </span>
  );
}

// ─── Assigned Projects Banner ─────────────────────────────────────────────────
function AssignedProjectsBanner({ projects }) {
  if (!projects || projects.length === 0) return null;
  return (
    <div className="bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-100 rounded-2xl p-4">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-indigo-100 rounded-xl flex-shrink-0">
          <Briefcase className="w-4 h-4 text-indigo-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-indigo-800 mb-2">
            You are assigned to {projects.length} active project{projects.length !== 1 ? "s" : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {projects.map(p => (
              <div key={p._id} className="flex items-center gap-2 bg-white border border-indigo-100 rounded-xl px-3 py-1.5 shadow-sm">
                <div className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-800">{p.name}</p>
                  {p.client && <p className="text-[10px] text-slate-400">{p.client}</p>}
                </div>
                {p.projectManager && (
                  <div className="flex items-center gap-1 ml-1 pl-2 border-l border-slate-100">
                    <Users className="w-3 h-3 text-slate-400" />
                    <span className="text-[10px] text-slate-500">
                      {p.projectManager.personalDetails?.firstName}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function TimesheetTab({ user, employee }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [projects, setProjects] = useState([]);
  const [timesheetStatus, setTimesheetStatus] = useState("Draft");
  const [currentWeekStart, setCurrentWeekStart] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  // rows: [ { id, project, entries: { 'yyyy-MM-dd': hours } } ]
  const [rows, setRows] = useState([{ id: Date.now(), project: "", entries: {} }]);

  useEffect(() => { fetchData(); }, [currentWeekStart]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const userId = user?.id;
      // Fetch projects where user is a member OR manager
      const [projRes, tsRes] = await Promise.all([
        fetch(`/api/tasks/projects?memberId=${userId}`),
        fetch(`/api/tasks/timesheets?employeeId=${userId}&weekStartDate=${format(currentWeekStart, "yyyy-MM-dd")}`)
      ]);

      if (projRes.ok) {
        const d = await projRes.json();
        setProjects(d.projects || []);
      }

      if (tsRes.ok) {
        const tsData = await tsRes.json();
        if (tsData.timesheet) {
          setTimesheetStatus(tsData.timesheet.status);
          if (tsData.entries?.length > 0) {
            const projectMap = {};
            tsData.entries.forEach(entry => {
              const pId = entry.project?._id || entry.project;
              const dateKey = format(new Date(entry.date), "yyyy-MM-dd");
              if (!projectMap[pId]) {
                projectMap[pId] = { id: Math.random(), project: pId, entries: {} };
              }
              projectMap[pId].entries[dateKey] = entry.hours;
            });
            setRows(Object.values(projectMap));
          } else {
            setRows([{ id: Date.now(), project: "", entries: {} }]);
          }
        } else {
          setTimesheetStatus("Draft");
          setRows([{ id: Date.now(), project: "", entries: {} }]);
        }
      }
    } catch {
      toast.error("Failed to load timesheet data");
    } finally {
      setLoading(false);
    }
  };

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));

  const handleAddRow = () => setRows(prev => [...prev, { id: Date.now(), project: "", entries: {} }]);

  const handleRemoveRow = (id) => {
    setRows(prev => prev.length > 1 ? prev.filter(r => r.id !== id) : [{ id: Date.now(), project: "", entries: {} }]);
  };

  const handleProjectChange = (id, projectId) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, project: projectId } : r));
  };

  const handleHourChange = (id, date, hours) => {
    const dateStr = format(date, "yyyy-MM-dd");
    setRows(prev => prev.map(r => {
      if (r.id !== id) return r;
      return { ...r, entries: { ...r.entries, [dateStr]: hours } };
    }));
  };

  const calculateRowTotal = (row) =>
    Object.values(row.entries).reduce((a, b) => a + (parseFloat(b) || 0), 0);

  const calculateDayTotal = (date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return rows.reduce((sum, r) => sum + (parseFloat(r.entries[dateStr]) || 0), 0);
  };

  const totalHours = rows.reduce((sum, r) => sum + calculateRowTotal(r), 0);

  const handleSave = async (submit = false) => {
    const badRows = rows.filter(r => !r.project && Object.values(r.entries).some(h => parseFloat(h) > 0));
    if (badRows.length > 0) {
      toast.error("Please select a project for all rows with hours.");
      return;
    }

    const flatEntries = [];
    rows.forEach(r => {
      if (!r.project) return;
      Object.entries(r.entries).forEach(([dateStr, hours]) => {
        const h = parseFloat(hours);
        if (h > 0) flatEntries.push({ project: r.project, date: new Date(dateStr), hours: h });
      });
    });

    try {
      setSaving(true);
      const res = await fetch("/api/tasks/timesheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employee: user?.id,
          weekStartDate: format(currentWeekStart, "yyyy-MM-dd"),
          status: submit ? "Submitted" : "Draft",
          entries: flatEntries
        })
      });
      if (res.ok) {
        toast.success(submit ? "Timesheet submitted for approval! ✅" : "Draft saved successfully.");
        setTimesheetStatus(submit ? "Submitted" : "Draft");
        fetchData();
      } else {
        const d = await res.json();
        toast.error(d.error || "Failed to save timesheet.");
      }
    } catch {
      toast.error("An error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const isReadOnly = timesheetStatus === "Submitted" || timesheetStatus === "Approved";

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <p className="text-sm text-slate-500">Loading timesheet…</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Assigned Projects Banner */}
      <AssignedProjectsBanner projects={projects} />

      {/* ── Header Card ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-indigo-50 rounded-xl border border-indigo-100">
            <CalendarIcon className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Weekly Timesheet</h2>
            <p className="text-sm text-slate-500">
              {format(currentWeekStart, "dd MMM yyyy")}
              {" – "}
              {format(endOfWeek(currentWeekStart, { weekStartsOn: 1 }), "dd MMM yyyy")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <StatusBadge status={timesheetStatus} />

          {/* Week Navigator */}
          <div className="flex items-center bg-slate-100 rounded-xl p-1 gap-1">
            <button
              onClick={() => setCurrentWeekStart(addDays(currentWeekStart, -7))}
              className="p-1.5 rounded-lg hover:bg-white hover:shadow-sm transition-all text-slate-600"
              title="Previous week"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}
              className="px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
            >
              Today
            </button>
            <button
              onClick={() => setCurrentWeekStart(addDays(currentWeekStart, 7))}
              className="p-1.5 rounded-lg hover:bg-white hover:shadow-sm transition-all text-slate-600"
              title="Next week"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Total hours pill */}
          <div className="flex items-center gap-1.5 bg-indigo-600 text-white rounded-xl px-3 py-1.5 text-sm font-bold shadow-sm shadow-indigo-200">
            <Clock className="w-4 h-4" />
            {totalHours}h total
          </div>
        </div>
      </div>

      {/* ── Grid Table ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" style={{ minWidth: 750 }}>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider w-52 min-w-[200px]">
                  Project
                </th>
                {weekDays.map((date, i) => {
                  const today = isSameDay(date, new Date());
                  const weekend = isWeekend(date);
                  return (
                    <th
                      key={i}
                      className={`px-2 py-3 text-center min-w-[80px] ${today ? "bg-indigo-50" : weekend ? "bg-orange-50/60" : ""}`}
                    >
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${today ? "text-indigo-500" : weekend ? "text-orange-400" : "text-slate-400"}`}>
                        {format(date, "EEE")}
                      </p>
                      <p className={`text-base font-black ${today ? "text-indigo-700" : weekend ? "text-orange-600" : "text-slate-700"}`}>
                        {format(date, "d")}
                      </p>
                      {today && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mx-auto mt-0.5" />}
                    </th>
                  );
                })}
                <th className="px-3 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-16">
                  Total
                </th>
                <th className="w-10" />
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {rows.map((row) => {
                const rowTotal = calculateRowTotal(row);
                const selectedProject = projects.find(p => p._id === row.project);
                return (
                  <tr key={row.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-3 py-3">
                      <select
                        value={row.project}
                        onChange={e => handleProjectChange(row.id, e.target.value)}
                        disabled={isReadOnly}
                        className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all appearance-none"
                      >
                        <option value="">Select project…</option>
                        {projects.map(p => (
                          <option key={p._id} value={p._id}>{p.name}</option>
                        ))}
                      </select>
                      {selectedProject?.client && (
                        <p className="text-[10px] text-slate-400 mt-1 pl-1 truncate">{selectedProject.client}</p>
                      )}
                    </td>

                    {weekDays.map((date, i) => (
                      <td key={i} className={`px-1.5 py-3 ${isSameDay(date, new Date()) ? "bg-indigo-50/30" : isWeekend(date) ? "bg-orange-50/20" : ""}`}>
                        <HourInput
                          value={row.entries[format(date, "yyyy-MM-dd")] || ""}
                          onChange={v => handleHourChange(row.id, date, v)}
                          disabled={isReadOnly}
                          isToday={isSameDay(date, new Date())}
                          isWeekendDay={isWeekend(date)}
                        />
                      </td>
                    ))}

                    <td className="px-3 py-3 text-center">
                      <span className={`text-sm font-black ${rowTotal > 0 ? "text-indigo-700" : "text-slate-300"}`}>
                        {rowTotal > 0 ? `${rowTotal}h` : "–"}
                      </span>
                    </td>

                    <td className="px-2 py-3 text-center">
                      {!isReadOnly && (
                        <button
                          onClick={() => handleRemoveRow(row.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>

            {/* Totals footer */}
            <tfoot>
              <tr className="bg-slate-50 border-t-2 border-slate-200">
                <td className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Total Hours
                </td>
                {weekDays.map((date, i) => {
                  const dayTotal = calculateDayTotal(date);
                  return (
                    <td key={i} className={`px-2 py-3 text-center ${isSameDay(date, new Date()) ? "bg-indigo-50/50" : ""}`}>
                      <span className={`text-sm font-black ${dayTotal > 0 ? "text-slate-800" : "text-slate-300"}`}>
                        {dayTotal > 0 ? `${dayTotal}h` : "–"}
                      </span>
                    </td>
                  );
                })}
                <td className="px-3 py-3 text-center">
                  <span className="text-base font-black text-indigo-700">{totalHours}h</span>
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Add Row */}
        {!isReadOnly && (
          <div className="px-4 py-3 border-t border-slate-100">
            <button
              onClick={handleAddRow}
              className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-xl px-3 py-1.5 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add Row
            </button>
          </div>
        )}
      </div>

      {/* ── No Projects Notice ── */}
      {projects.length === 0 && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800">
          <Info className="w-5 h-5 flex-shrink-0 text-amber-500 mt-0.5" />
          <div>
            <p className="font-semibold">No projects assigned yet</p>
            <p className="text-amber-700 mt-0.5">Your HR or Project Manager needs to add you to a project before you can log hours. Contact your manager if this seems incorrect.</p>
          </div>
        </div>
      )}

      {/* ── Action Buttons ── */}
      {!isReadOnly && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-4 pb-8">
          <p className="text-xs text-slate-400">
            {totalHours > 0
              ? `${totalHours} hours logged across ${rows.filter(r => r.project && calculateRowTotal(r) > 0).length} project(s)`
              : "No hours logged yet for this week"}
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => handleSave(false)}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Draft
            </button>
            <button
              onClick={() => handleSave(true)}
              disabled={saving || totalHours === 0}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-sm shadow-indigo-200 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Submit Timesheet
            </button>
          </div>
        </div>
      )}

      {/* Read-only notice */}
      {isReadOnly && (
        <div className={`flex items-center gap-3 rounded-2xl border p-4 text-sm font-medium ${
          timesheetStatus === "Approved"
            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
            : "bg-amber-50 border-amber-200 text-amber-800"
        }`}>
          {timesheetStatus === "Approved"
            ? <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            : <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          }
          This timesheet has been <strong>{timesheetStatus.toLowerCase()}</strong> and cannot be edited.
        </div>
      )}
    </div>
  );
}
