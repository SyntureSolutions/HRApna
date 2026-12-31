"use client";

import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { currentPeriod, periodLabel } from "@/lib/performance/constants";
import { api, ErrorBox, fmtDate, inputCls, Loading, MonthPicker, Panel, primaryBtn, secondaryBtn, StatusBadge, Table, useApi } from "./ui";

function NewCycle({ onDone, onNeedForm }) {
  const { data, error, loading } = useApi("/forms");
  const [period, setPeriod] = useState(currentPeriod());
  const [name, setName] = useState("");
  const [formId, setFormId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  if (error) return <ErrorBox message={error} />;
  if (loading) return <Loading />;
  if (!data.forms.length) {
    return (
      <Panel title="Create an appraisal form first" subtitle="A review cycle needs a form with KPIs, questions and weightages.">
        <button type="button" className={primaryBtn} onClick={onNeedForm}>Go to form builder</button>
      </Panel>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { cycle } = await api("/cycles", { method: "POST", body: { period, name, formId, dueDate } });
      toast.success("Review cycle created. Now assign employees.");
      onDone(cycle);
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  };
  const label = "block text-xs font-semibold text-slate-600 mb-1";
  return (
    <Panel title="New monthly review cycle">
      <form onSubmit={submit} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div><span className={label}>Review month</span><MonthPicker label="Review" value={period} onChange={setPeriod} /></div>
        <label><span className={label}>Cycle name (optional)</span>
          <input className={inputCls} maxLength={150} value={name} onChange={(e) => setName(e.target.value)} placeholder={`${periodLabel(period)} Review`} /></label>
        <label><span className={label}>Appraisal form</span>
          <select required className={inputCls} value={formId} onChange={(e) => setFormId(e.target.value)}>
            <option value="">Select a form</option>
            {data.forms.map((f) => <option key={f._id} value={f._id}>{f.title}</option>)}
          </select></label>
        <label><span className={label}>Self-appraisal due date (optional)</span>
          <input type="date" className={inputCls} value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></label>
        <div className="sm:col-span-2 lg:col-span-4 flex gap-2">
          <button className={primaryBtn} disabled={saving}>{saving && <Loader2 className="w-4 h-4 animate-spin" />} Create cycle</button>
          <button type="button" className={secondaryBtn} onClick={() => onDone(null)}>Cancel</button>
        </div>
      </form>
    </Panel>
  );
}

export default function CyclesTab({ cycles, reload, go }) {
  const [creating, setCreating] = useState(false);

  const run = async (fn) => {
    try { await fn(); reload(); } catch (err) { toast.error(err.message); }
  };
  const sum = (c, ...s) => s.reduce((a, x) => a + (c.counts[x] || 0), 0);

  return (
    <div className="space-y-4">
      {creating && (
        <NewCycle onNeedForm={() => go({ tab: "forms" })} onDone={(cycle) => {
          setCreating(false);
          if (cycle) { reload(); go({ tab: "assign", cycle: cycle._id }); }
        }} />
      )}
      <Panel title="Monthly review cycles" subtitle="One cycle per month and form. Use separate cycles when departments need different KPIs."
        action={!creating && <button type="button" className={primaryBtn} onClick={() => setCreating(true)}><Plus className="w-4 h-4" /> New cycle</button>}>
        <Table rows={cycles} empty="No review cycles yet" columns={[
          { label: "Cycle", render: (c) => <div><p className="font-semibold text-slate-900">{c.name}</p><p className="text-xs text-slate-500">{periodLabel(c.period)} · {c.formTitle}</p></div> },
          { label: "Due", render: (c) => <span className="whitespace-nowrap">{fmtDate(c.dueDate)}</span> },
          { label: "Status", render: (c) => <StatusBadge status={c.status} /> },
          { label: "Pending self", right: true, render: (c) => sum(c, "Assigned", "In Progress") },
          { label: "Pending HR", right: true, render: (c) => sum(c, "Submitted", "Under Review") },
          { label: "Finalized", right: true, render: (c) => sum(c, "Finalized") },
          { label: "Published", right: true, render: (c) => sum(c, "Published") },
          { label: "Actions", render: (c) => {
            const assigned = Object.values(c.counts).reduce((a, b) => a + b, 0);
            return (
              <div className="flex gap-3 text-sm font-semibold text-indigo-600 whitespace-nowrap">
                {c.status === "Open" && <button type="button" onClick={() => go({ tab: "assign", cycle: c._id })}>Assign</button>}
                {assigned > 0 && <button type="button" onClick={() => go({ tab: "evaluations", cycle: c._id })}>Reviews</button>}
                <button type="button" className="text-slate-600" onClick={() => {
                  if (c.status === "Open" && !window.confirm(`Close "${c.name}"? Employees who haven't submitted will no longer be able to.`)) return;
                  run(() => api(`/cycles/${c._id}`, { method: "PATCH", body: { status: c.status === "Open" ? "Closed" : "Open" } }));
                }}>{c.status === "Open" ? "Close" : "Reopen"}</button>
                {!assigned && <button type="button" className="text-red-600" onClick={() =>
                  window.confirm(`Delete "${c.name}"?`) && run(() => api(`/cycles/${c._id}`, { method: "DELETE" }))}>Delete</button>}
              </div>
            );
          } },
        ]} />
      </Panel>
    </div>
  );
}
