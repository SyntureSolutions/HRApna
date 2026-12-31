"use client";

import { useMemo, useState } from "react";
import { BarChart3, Download, GitCompare, History, Star, Target, Users } from "lucide-react";
import { toast } from "sonner";
import { exportToExcel } from "@/utils/exportToExcel";
import { periodLabel, periodShort, ratingLabel } from "@/lib/performance/constants";
import {
  Empty, ErrorBox, inputCls, Loading, MonthPicker, PageHeader, Panel, pct, PersonCell, primaryBtn, Score, StatusBadge, TabBar, Table, useApi,
} from "@/components/performance/ui";
import { LineChart } from "@/components/performance/charts";

const TABS = [
  { id: "employees", label: "Employee Performance", icon: Users },
  { id: "kpis", label: "KPI Achievement", icon: Target },
  { id: "ratings", label: "Monthly Ratings", icon: Star },
  { id: "compare", label: "Comparison", icon: GitCompare },
  { id: "history", label: "Employee History", icon: History },
];

const mean = (list) => {
  const v = list.filter((x) => x !== null && x !== undefined);
  return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 100) / 100 : null;
};
const groupBy = (rows, key) => {
  const map = new Map();
  rows.forEach((r) => map.set(key(r), [...(map.get(key(r)) || []), r]));
  return map;
};
const signed = (n) => (n === null ? "—" : `${n > 0 ? "+" : ""}${n.toFixed(2)}`);

export default function PerformanceReports() {
  const [tab, setTab] = useState("employees");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [department, setDepartment] = useState("");
  const [search, setSearch] = useState("");
  const [compared, setCompared] = useState(["", "", "", ""]);
  const [person, setPerson] = useState("");

  const { data, error, loading, reload } = useApi(`/reports?${new URLSearchParams({ from, to })}`);
  const all = useMemo(() => data?.rows || [], [data]);
  const departments = [...new Set(all.map((r) => r.employeeInfo?.department).filter(Boolean))].sort();

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return all.filter((r) =>
      (!department || r.employeeInfo?.department === department) &&
      (!term || `${r.employeeInfo?.name} ${r.employeeInfo?.code}`.toLowerCase().includes(term)));
  }, [all, department, search]);

  const periods = [...new Set(rows.map((r) => r.period))].sort();
  // Rows arrive oldest first, so the last one carries the employee's latest details
  const employees = [...groupBy(rows, (r) => r.employee)].map(([id, list]) => {
    const last = list.at(-1);
    const prev = list.at(-2);
    return {
      _id: id, list, last, employeeInfo: last.employeeInfo, average: mean(list.map((r) => r.finalScore)),
      achievement: mean(list.map((r) => r.achievement)),
      change: prev ? Math.round((last.finalScore - prev.finalScore) * 100) / 100 : null,
    };
  }).sort((a, b) => b.average - a.average);
  const kpiRows = rows.flatMap((r) => r.kpis.map((k) => ({ ...k, period: r.period, employeeInfo: r.employeeInfo }))).reverse();
  const months = [...groupBy(rows, (r) => r.period)].map(([period, list]) => ({
    _id: period, count: list.length, average: mean(list.map((r) => r.finalScore)), achievement: mean(list.map((r) => r.achievement)),
    highest: Math.max(...list.map((r) => r.finalScore)), lowest: Math.min(...list.map((r) => r.finalScore)),
  }));
  const slots = compared.map((id) => employees.find((e) => e._id === id));
  const chosen = slots.filter(Boolean);
  const scoreIn = (e, p) => e.list.find((r) => r.period === p)?.finalScore ?? null;
  const selected = employees.find((e) => e._id === person) || employees[0];

  const who = (info) => ({ Employee: info?.name, Code: info?.code, Department: info?.department });
  const sheets = {
    employees: () => employees.map((e) => ({ ...who(e.employeeInfo), "Months reviewed": e.list.length, "Average rating": e.average, "Latest month": periodLabel(e.last.period), "Latest rating": e.last.finalScore, "Change vs previous": e.change, "KPI achievement %": e.achievement })),
    kpis: () => kpiRows.map((k) => ({ Month: periodLabel(k.period), ...who(k.employeeInfo), KPI: k.title, Unit: k.unit, Target: k.target, Actual: k.actual, "Achievement %": k.achievement, "Weightage %": k.weightage, "HR rating": k.hrRating })),
    ratings: () => rows.map((r) => ({ Month: periodLabel(r.period), ...who(r.employeeInfo), "Self score": r.selfScore, "Final score": r.finalScore, Rating: ratingLabel(r.finalScore), "KPI achievement %": r.achievement, Status: r.status })),
    compare: () => periods.map((p) => ({ Month: periodLabel(p), ...Object.fromEntries(chosen.map((e) => [`${e.employeeInfo.name} (${e.employeeInfo.code})`, scoreIn(e, p)])) })),
    history: () => (selected?.list || []).map((r) => ({ Month: periodLabel(r.period), ...who(r.employeeInfo), "Self score": r.selfScore, "Final score": r.finalScore, "KPI achievement %": r.achievement, "HR feedback": r.hrFeedback, "Improvement suggestions": r.improvementSuggestions })),
  };
  const exportTab = () => {
    if (tab === "compare" && !chosen.length) return toast.error("Select employees to compare first.");
    const sheet = sheets[tab]();
    if (!sheet.length) return toast.error("There is nothing to export.");
    exportToExcel(sheet, `performance_${tab}`, TABS.find((t) => t.id === tab).label);
  };

  const label = "block text-xs font-semibold text-slate-600 mb-1";
  const options = employees.map((e) => <option key={e._id} value={e._id}>{e.employeeInfo.name} ({e.employeeInfo.code})</option>);

  return (
    <div className="space-y-6">
      <PageHeader icon={BarChart3} title="Performance Reports" subtitle="Finalized and published reviews">
        <button type="button" className={primaryBtn} onClick={exportTab} disabled={!rows.length}><Download className="w-4 h-4" /> Export to Excel</button>
      </PageHeader>

      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div><span className={label}>From</span><MonthPicker label="From" emptyLabel="Any month" value={from} onChange={setFrom} /></div>
        <div><span className={label}>To</span><MonthPicker label="To" emptyLabel="Any month" value={to} onChange={setTo} /></div>
        <label><span className={label}>Department</span>
          <select className={inputCls} value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">All departments</option>{departments.map((d) => <option key={d}>{d}</option>)}
          </select></label>
        <label><span className={label}>Employee</span>
          <input className={inputCls} placeholder="Name or code" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
      </div>

      <TabBar tabs={TABS} value={tab} onChange={setTab} />

      {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <Loading /> : !rows.length ? (
        <Panel><Empty title="No completed reviews found">Reports fill in once reviews are finalized. Try a wider date range if you expected results.</Empty></Panel>
      ) : (
        <>
          {tab === "employees" && (
            <Panel title="Employee-wise performance" subtitle="Highest average rating first">
              <Table rows={employees} columns={[
                { label: "Employee", render: (e) => <PersonCell info={e.employeeInfo} /> },
                { label: "Months", right: true, render: (e) => e.list.length },
                { label: "Average rating", right: true, render: (e) => <Score value={e.average} /> },
                { label: "Latest", right: true, render: (e) => <><Score value={e.last.finalScore} /><p className="text-xs text-slate-500">{periodLabel(e.last.period)}</p></> },
                { label: "Change", right: true, render: (e) => signed(e.change) },
                { label: "KPI achievement", right: true, render: (e) => pct(e.achievement) },
                { label: "", render: (e) => <button type="button" className="font-semibold text-indigo-600" onClick={() => { setPerson(e._id); setTab("history"); }}>History</button> },
              ]} />
            </Panel>
          )}
          {tab === "kpis" && (
            <Panel title="Monthly KPI achievement" subtitle="Actual result against target, newest month first">
              <Table rows={kpiRows} empty="No KPIs in these reviews" columns={[
                { label: "Month", render: (k) => <span className="whitespace-nowrap">{periodLabel(k.period)}</span> },
                { label: "Employee", render: (k) => <PersonCell info={k.employeeInfo} /> },
                { label: "KPI", render: (k) => k.title },
                { label: "Target", right: true, render: (k) => `${k.target} ${k.unit || ""}` },
                { label: "Actual", right: true, render: (k) => `${k.actual ?? "—"} ${k.unit || ""}` },
                { label: "Achievement", right: true, render: (k) => <b>{pct(k.achievement)}</b> },
                { label: "HR rating", right: true, render: (k) => k.hrRating },
              ]} />
            </Panel>
          )}
          {tab === "ratings" && (
            <>
              <Panel title="Average rating by month" subtitle="1–5 scale">
                <LineChart label="Average rating by month" max={5} step={1} labels={months.map((m) => periodShort(m._id))}
                  series={[{ name: "Average rating", values: months.map((m) => m.average) }]} notes={months.map((m) => ` ${m.count} reviewed`)} />
              </Panel>
              <Panel title="Month summary">
                <Table rows={[...months].reverse()} columns={[
                  { label: "Month", render: (m) => periodLabel(m._id) },
                  { label: "Reviewed", right: true, render: (m) => m.count },
                  { label: "Average", right: true, render: (m) => <Score value={m.average} /> },
                  { label: "Highest", right: true, render: (m) => m.highest.toFixed(2) },
                  { label: "Lowest", right: true, render: (m) => m.lowest.toFixed(2) },
                  { label: "KPI achievement", right: true, render: (m) => pct(m.achievement) },
                ]} />
              </Panel>
              <Panel title="All ratings">
                <Table rows={[...rows].reverse()} columns={[
                  { label: "Month", render: (r) => <span className="whitespace-nowrap">{periodLabel(r.period)}</span> },
                  { label: "Employee", render: (r) => <PersonCell info={r.employeeInfo} /> },
                  { label: "Self score", right: true, render: (r) => <Score value={r.selfScore} /> },
                  { label: "Final score", right: true, render: (r) => <Score value={r.finalScore} /> },
                  { label: "Rating", render: (r) => ratingLabel(r.finalScore) },
                  { label: "Status", render: (r) => <StatusBadge status={r.status} /> },
                ]} />
              </Panel>
            </>
          )}
          {tab === "compare" && (
            <Panel title="Compare employees across months" subtitle="Choose up to four">
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-5">
                {compared.map((id, i) => (
                  <select key={i} aria-label={`Employee ${i + 1}`} className={inputCls} value={slots[i] ? id : ""}
                    onChange={(e) => {
                      const next = e.target.value;
                      if (next && compared.includes(next)) return toast.error("That employee is already selected.");
                      setCompared(compared.map((x, j) => (j === i ? next : x)));
                    }}>
                    <option value="">Employee {i + 1}</option>{options}
                  </select>
                ))}
              </div>
              {!chosen.length ? <Empty title="Select employees to compare" /> : (
                <>
                  <LineChart label="Final rating by month for the selected employees" height={300} max={5} step={1} labels={periods.map(periodShort)}
                    series={chosen.map((e) => ({ name: e.employeeInfo.name, slot: slots.indexOf(e), values: periods.map((p) => scoreIn(e, p)) }))} />
                  <div className="mt-5" />
                  <Table rows={[...periods].reverse()} rowKey={(p) => p} columns={[
                    { label: "Month", render: (p) => periodLabel(p) },
                    ...chosen.map((e) => ({ label: `${e.employeeInfo.name} (${e.employeeInfo.code})`, right: true, render: (p) => <Score value={scoreIn(e, p)} /> })),
                  ]} />
                </>
              )}
            </Panel>
          )}
          {tab === "history" && (
            <Panel title="Performance history" subtitle="Every completed month for one employee"
              action={<select aria-label="Employee" className={`${inputCls} sm:!w-72`} value={selected._id} onChange={(e) => setPerson(e.target.value)}>{options}</select>}>
              <LineChart label={`Final and self rating by month for ${selected.employeeInfo.name}`} max={5} step={1} labels={selected.list.map((r) => periodShort(r.period))}
                series={[{ name: "Final score", values: selected.list.map((r) => r.finalScore) }, { name: "Self score", values: selected.list.map((r) => r.selfScore) }]} />
              <div className="mt-5" />
              <Table rows={[...selected.list].reverse()} columns={[
                { label: "Month", render: (r) => <span className="whitespace-nowrap">{periodLabel(r.period)}</span> },
                { label: "Self score", right: true, render: (r) => <Score value={r.selfScore} /> },
                { label: "Final score", right: true, render: (r) => <Score value={r.finalScore} withLabel /> },
                { label: "KPI achievement", right: true, render: (r) => pct(r.achievement) },
                { label: "HR feedback", render: (r) => <p className="min-w-60 max-w-md whitespace-pre-wrap">{r.hrFeedback}</p> },
              ]} />
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
