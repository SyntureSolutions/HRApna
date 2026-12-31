"use client";

import { useMemo, useState } from "react";
import { Loader2, Search, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { api, Empty, ErrorBox, inputCls, Loading, Panel, primaryBtn, useApi } from "./ui";

export default function AssignTab({ cycle, cyclePicker, reload, go }) {
  const { data, error, loading, reload: retry } = useApi("/employees");
  const reviews = useApi(cycle ? `/reviews?cycle=${cycle._id}` : null);
  const [selected, setSelected] = useState(new Set());
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [saving, setSaving] = useState(false);

  const assigned = useMemo(() => new Set(reviews.data?.reviews.map((r) => r.employee)), [reviews.data]);
  const employees = data?.employees || [];
  const departments = [...new Set(employees.map((e) => e.department).filter(Boolean))].sort();
  const term = search.trim().toLowerCase();
  const visible = employees.filter((e) =>
    (!department || e.department === department) &&
    (!term || `${e.name} ${e.code} ${e.designation}`.toLowerCase().includes(term)));
  const free = visible.filter((e) => !assigned.has(e._id));
  const chosen = [...selected].filter((id) => !assigned.has(id));
  const allChecked = free.length > 0 && free.every((e) => selected.has(e._id));

  const toggle = (ids, on) => setSelected((s) => {
    const next = new Set(s);
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
    return next;
  });

  const assign = async () => {
    setSaving(true);
    try {
      const { assigned: n, skipped } = await api(`/cycles/${cycle._id}/assign`, { method: "POST", body: { employeeIds: chosen } });
      if (n) toast.success(`Assigned to ${n} employee${n === 1 ? "" : "s"}. They have been notified.`);
      if (skipped) toast.warning(`${skipped} skipped: already assigned a review for this month.`);
      setSelected(new Set());
      reviews.reload();
      reload();
      if (n) go({ tab: "evaluations", cycle: cycle._id });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel title="Assign employees" subtitle="Pick individuals, or filter by a department and select everyone in it" action={cyclePicker}>
      {!cycle ? <Empty title="Create a review cycle first" />
        : cycle.status === "Closed" ? <Empty title="This cycle is closed">Reopen it from Review Cycles to assign more employees.</Empty>
        : error ? <ErrorBox message={error} onRetry={retry} />
        : loading || reviews.loading ? <Loading /> : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input className={`${inputCls} !pl-9`} placeholder="Search name, code or designation" aria-label="Search employees" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className={`${inputCls} sm:!w-56`} aria-label="Department" value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="">All departments</option>
              {departments.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <label className="flex items-center gap-3 px-4 py-3 bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-700">
              <input type="checkbox" className="w-4 h-4 accent-indigo-600" checked={allChecked} disabled={!free.length}
                onChange={(e) => toggle(free.map((x) => x._id), e.target.checked)} />
              Select all {department || "shown"} ({free.length})
            </label>
            <div className="max-h-[28rem] overflow-y-auto divide-y divide-slate-100">
              {visible.map((e) => {
                const done = assigned.has(e._id);
                return (
                  <label key={e._id} className={`flex items-center gap-3 px-4 py-2.5 text-sm ${done ? "opacity-60" : "hover:bg-slate-50 cursor-pointer"}`}>
                    <input type="checkbox" className="w-4 h-4 accent-indigo-600" disabled={done} checked={done || selected.has(e._id)}
                      onChange={(ev) => toggle([e._id], ev.target.checked)} />
                    <span className="flex-1 min-w-0">
                      <span className="font-semibold text-slate-900">{e.name}</span>
                      <span className="text-slate-500"> · {e.code}</span>
                      <span className="block text-xs text-slate-500">{[e.designation, e.department].filter(Boolean).join(" · ")}</span>
                    </span>
                    {done && <span className="text-xs font-semibold text-slate-500">Assigned</span>}
                  </label>
                );
              })}
              {!visible.length && <Empty title="No matching employees" />}
            </div>
          </div>

          <div className="flex justify-end">
            <button type="button" className={primaryBtn} disabled={!chosen.length || saving} onClick={assign}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
              Assign {chosen.length || ""} {chosen.length === 1 ? "employee" : "employees"}
            </button>
          </div>
        </div>
      )}
    </Panel>
  );
}
