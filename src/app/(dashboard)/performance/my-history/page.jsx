"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, GitCompare, History, MessageSquare, Target } from "lucide-react";
import { periodLabel, periodShort } from "@/lib/performance/constants";
import { kpiAchievement } from "@/lib/performance/scoring";
import { Empty, ErrorBox, inputCls, Loading, PageHeader, Panel, pct, Score, StatusBadge, TabBar, Table, useApi } from "@/components/performance/ui";
import { FeedbackBlock } from "@/components/performance/ReviewSheet";
import { LineChart } from "@/components/performance/charts";

const TABS = [
  { id: "appraisals", label: "Appraisals & Ratings", icon: CalendarDays },
  { id: "kpis", label: "KPI Achievement", icon: Target },
  { id: "feedback", label: "HR Feedback", icon: MessageSquare },
  { id: "compare", label: "Compare Months", icon: GitCompare },
];

/** One line per KPI/category title appearing in either month. */
function comparisonRows(a, b) {
  const collect = (r) => new Map([
    ...r.kpis.map((k) => [`KPI: ${k.title}`, { rating: k.hrRating, achievement: kpiAchievement(k) }]),
    ...r.categories.map((c) => [c.title, { rating: c.questions.reduce((s, q) => s + q.hrRating, 0) / c.questions.length }]),
  ]);
  const [x, y] = [collect(a), collect(b)];
  return [
    { title: "Final score", a: { rating: a.finalScore, achievement: a.achievement }, b: { rating: b.finalScore, achievement: b.achievement } },
    ...[...new Set([...x.keys(), ...y.keys()])].map((title) => ({ title, a: x.get(title), b: y.get(title) })),
  ];
}

export default function MyPerformanceHistory() {
  const { data, error, reload } = useApi("/me");
  const [tab, setTab] = useState("appraisals");
  const [pair, setPair] = useState([null, null]);
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const reviews = data.reviews.filter((r) => ["Submitted", "Published"].includes(r.status));
  const published = reviews.filter((r) => r.status === "Published");
  const trend = [...published].reverse();
  const kpiRows = reviews.flatMap((r) => r.kpis.map((k) => ({ ...k, period: r.period })));
  const find = (id, fallback) => published.find((r) => r._id === id) || fallback;
  const earlier = find(pair[0], published[1]);
  const later = find(pair[1], published[0]);

  const picker = (value, i, label) => (
    <select aria-label={label} className={`${inputCls} !w-44`} value={value._id} onChange={(e) => setPair(i ? [earlier._id, e.target.value] : [e.target.value, later._id])}>
      {published.map((r) => <option key={r._id} value={r._id}>{periodLabel(r.period)}</option>)}
    </select>
  );
  const cell = (v) => v ? (
    <><Score value={v.rating} />{v.achievement !== undefined && <p className="text-xs text-slate-500">{pct(v.achievement)} achieved</p>}</>
  ) : "—";

  return (
    <div className="space-y-6">
      <PageHeader icon={History} title="Performance History" subtitle="Your previous monthly appraisals and results" />
      <TabBar tabs={TABS} value={tab} onChange={setTab} />

      {!reviews.length ? <Panel><Empty title="No history yet">Submitted appraisals appear here.</Empty></Panel> : (
        <>
          {tab === "appraisals" && (
            <>
              {trend.length > 0 && (
                <Panel title="Rating by month" subtitle="1–5 scale">
                  <LineChart label="Final and self rating by month" max={5} step={1} labels={trend.map((r) => periodShort(r.period))}
                    series={[{ name: "Final score", values: trend.map((r) => r.finalScore) }, { name: "Self score", values: trend.map((r) => r.selfScore) }]} />
                </Panel>
              )}
              <Panel title="Monthly appraisals">
                <Table rows={reviews} columns={[
                  { label: "Month", render: (r) => <b className="text-slate-900 whitespace-nowrap">{periodLabel(r.period)}</b> },
                  { label: "Status", render: (r) => <StatusBadge status={r.status} /> },
                  { label: "KPI achievement", right: true, render: (r) => pct(r.achievement) },
                  { label: "Self score", right: true, render: (r) => <Score value={r.selfScore} /> },
                  { label: "Final score", right: true, render: (r) => <Score value={r.finalScore} withLabel /> },
                  { label: "", render: (r) => <Link className="font-semibold text-indigo-600" href={`/performance/my-appraisal?id=${r._id}`}>View</Link> },
                ]} />
              </Panel>
            </>
          )}
          {tab === "kpis" && (
            <Panel title="KPI achievement history">
              <Table rows={kpiRows} empty="No KPIs yet" columns={[
                { label: "Month", render: (k) => <span className="whitespace-nowrap">{periodLabel(k.period)}</span> },
                { label: "KPI", render: (k) => k.title },
                { label: "Target", right: true, render: (k) => `${k.target} ${k.unit || ""}` },
                { label: "Actual", right: true, render: (k) => `${k.actual ?? "—"} ${k.unit || ""}` },
                { label: "Achievement", right: true, render: (k) => <b>{pct(kpiAchievement(k))}</b> },
                { label: "HR rating", right: true, render: (k) => k.hrRating ?? "—" },
              ]} />
            </Panel>
          )}
          {tab === "feedback" && (published.length ? published.map((r) => (
            <Panel key={r._id} title={periodLabel(r.period)} action={<Score value={r.finalScore} withLabel />}>
              <div className="space-y-4">
                <FeedbackBlock title="Feedback" text={r.hrFeedback} />
                <FeedbackBlock title="Improvement suggestions" text={r.improvementSuggestions} />
              </div>
            </Panel>
          )) : <Panel><Empty title="No feedback published yet" /></Panel>)}
          {tab === "compare" && (published.length < 2 ? (
            <Panel><Empty title="Nothing to compare yet">You need results from at least two months.</Empty></Panel>
          ) : (
            <Panel title="Compare two months" action={<div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">{picker(earlier, 0, "First month")} vs {picker(later, 1, "Second month")}</div>}>
              <Table rows={comparisonRows(earlier, later)} rowKey={(r) => r.title} columns={[
                { label: "Item", render: (r) => <span className="font-medium text-slate-900">{r.title}</span> },
                { label: "First month", right: true, render: (r) => cell(r.a) },
                { label: "Second month", right: true, render: (r) => cell(r.b) },
                { label: "Change", right: true, render: (r) => {
                  if (!r.a || !r.b) return "—";
                  const d = r.b.rating - r.a.rating;
                  return `${d > 0 ? "+" : ""}${d.toFixed(2)}`;
                } },
              ]} />
            </Panel>
          ))}
        </>
      )}
    </div>
  );
}
