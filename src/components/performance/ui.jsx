"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Inbox, Loader2 } from "lucide-react";
import { MONTHS, RATING_LABELS, ratingLabel } from "@/lib/performance/constants";

export const inputCls =
  "w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";
export const primaryBtn =
  "inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed";
export const secondaryBtn =
  "inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 px-4 py-2 rounded-lg text-sm text-slate-700 font-medium shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed";

/** Calls a performance endpoint; throws an Error carrying the server's message. */
export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(`/api/performance${path}`, {
    method,
    cache: "no-store",
    ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong. Please try again.");
  return data;
}

/** Loads a GET endpoint; pass null to skip. Keeps old data on screen while reloading. */
export function useApi(path) {
  const [state, setState] = useState({ path: null, data: null, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return;
    let stale = false;
    api(path)
      .then((data) => !stale && setState({ path, data, error: null }))
      .catch((err) => !stale && setState({ path, data: null, error: err.message }));
    return () => { stale = true; };
  }, [path, tick]);
  const reload = useCallback(() => setTick((n) => n + 1), []);
  return { data: state.data, error: state.error, loading: !!path && state.path !== path, reload };
}

export function PageHeader({ icon: Icon, title, subtitle, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 shrink-0 bg-indigo-100 rounded-xl flex items-center justify-center border border-indigo-200">
          <Icon className="w-5 h-5 text-indigo-600" />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          <p className="text-slate-500 text-sm">{subtitle}</p>
        </div>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Panel({ title, subtitle, action, className = "", children }) {
  return (
    <section className={`bg-white border border-slate-200 shadow-sm rounded-2xl p-5 ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            {title && <h2 className="font-bold text-slate-900">{title}</h2>}
            {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 h-full">
      <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center mb-3">
        <Icon className="w-5 h-5 text-indigo-600" />
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-slate-600 text-sm mt-0.5 font-medium">{label}</p>
      {hint && <p className="text-slate-500 text-xs mt-1">{hint}</p>}
    </div>
  );
}

export function TabBar({ tabs, value, onChange }) {
  const bar = useRef(null);
  // On small screens the bar scrolls sideways; keep the active tab in view
  useEffect(() => {
    const tab = bar.current?.querySelector('[aria-selected="true"]');
    if (tab) bar.current.scrollLeft = tab.offsetLeft - bar.current.offsetLeft - 16;
  }, [value]);
  return (
    <div ref={bar} role="tablist" className="flex gap-1 overflow-x-auto bg-white border border-slate-200 shadow-sm rounded-xl p-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-semibold transition ${
            value === t.id ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          {t.icon && <t.icon className="w-4 h-4" />}
          {t.label}
        </button>
      ))}
    </div>
  );
}

const STATUS_STYLES = {
  "Assigned": "bg-slate-100 text-slate-700",
  "In Progress": "bg-blue-100 text-blue-700",
  "Submitted": "bg-amber-100 text-amber-800",
  "Under Review": "bg-orange-100 text-orange-800",
  "Finalized": "bg-teal-100 text-teal-800",
  "Published": "bg-emerald-100 text-emerald-800",
  "Open": "bg-emerald-100 text-emerald-800",
  "Closed": "bg-slate-200 text-slate-700",
};

export function StatusBadge({ status }) {
  return (
    <span className={`inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[status] || STATUS_STYLES.Assigned}`}>
      {status}
    </span>
  );
}

export function Score({ value, withLabel }) {
  if (value === null || value === undefined) return <span className="text-slate-400">—</span>;
  return (
    <span className="whitespace-nowrap">
      <b className="text-slate-900">{value.toFixed(2)}</b>
      <span className="text-slate-500"> / 5{withLabel && ` · ${ratingLabel(value)}`}</span>
    </span>
  );
}

export const pct = (v) => (v === null || v === undefined ? "—" : `${Math.round(v)}%`);
export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "—";
/** Due dates are whole days: overdue starts once the day has ended. */
export const isOverdue = (r) =>
  !!r.dueDate && ["Assigned", "In Progress"].includes(r.status) && Date.now() > new Date(r.dueDate).getTime() + 86400000;

export function RatingInput({ value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          title={`${n} – ${RATING_LABELS[n]}`}
          onClick={() => onChange(n)}
          className={`w-9 h-9 rounded-lg border text-sm font-bold transition ${
            value === n ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-slate-200 text-slate-600 hover:border-indigo-400"
          }`}
        >
          {n}
        </button>
      ))}
      <span className="text-xs text-slate-500 ml-1">{value ? RATING_LABELS[value] : "Not rated"}</span>
    </div>
  );
}

/** Month + year selects → "YYYY-MM". With `emptyLabel` the month can be cleared to "". */
export function MonthPicker({ value, onChange, emptyLabel, label }) {
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(value ? value.slice(0, 4) : String(thisYear));
  const month = value ? value.slice(5) : "";
  const shownYear = value ? value.slice(0, 4) : year;
  const years = [...new Set([...Array.from({ length: 7 }, (_, i) => String(thisYear + 1 - i)), shownYear])].sort().reverse();
  return (
    <div className="flex gap-2">
      <select aria-label={`${label} month`} className={inputCls} value={month}
        onChange={(e) => onChange(e.target.value ? `${shownYear}-${e.target.value}` : "")}>
        {(emptyLabel || !month) && <option value="">{emptyLabel || "Month"}</option>}
        {MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>)}
      </select>
      <select aria-label={`${label} year`} className={`${inputCls} !w-24`} value={shownYear}
        onChange={(e) => { setYear(e.target.value); if (month) onChange(`${e.target.value}-${month}`); }}>
        {years.map((y) => <option key={y}>{y}</option>)}
      </select>
    </div>
  );
}

export function Loading() {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-slate-500 text-sm">
      <Loader2 className="w-5 h-5 animate-spin" /> Loading…
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="text-center py-12 px-4">
      <Inbox className="w-9 h-9 text-slate-300 mx-auto mb-3" />
      <p className="font-semibold text-slate-700">{title}</p>
      {children && <div className="text-sm text-slate-500 mt-1">{children}</div>}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 text-sm">
      <AlertCircle className="w-5 h-5 shrink-0" />
      <span className="flex-1">{message}</span>
      {onRetry && <button type="button" onClick={onRetry} className="font-semibold underline">Try again</button>}
    </div>
  );
}

/** columns: [{ label, render(row), right? }] */
export function Table({ columns, rows, rowKey = (r) => r._id, empty = "Nothing to show yet" }) {
  if (!rows.length) return <Empty title={empty} />;
  return (
    <div className="overflow-x-auto -mx-5 -mb-5">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
            {columns.map((c) => (
              <th key={c.label} scope="col" className={`px-5 py-3 font-semibold whitespace-nowrap ${c.right ? "text-right" : "text-left"}`}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((r, i) => (
            <tr key={rowKey(r, i)} className="hover:bg-slate-50/60">
              {columns.map((c) => (
                <td key={c.label} className={`px-5 py-3 text-slate-700 ${c.right ? "text-right tabular-nums" : ""}`}>{c.render(r)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PersonCell({ info }) {
  return (
    <div>
      <p className="font-semibold text-slate-900 whitespace-nowrap">{info?.name || "—"}</p>
      <p className="text-xs text-slate-500">{[info?.code, info?.department].filter(Boolean).join(" · ")}</p>
    </div>
  );
}
