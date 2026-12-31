"use client";

import Link from "next/link";
import { BellRing, CalendarCheck, LayoutDashboard, Star, Target } from "lucide-react";
import { currentPeriod, periodLabel, periodShort, ratingLabel, SELF_EDITABLE } from "@/lib/performance/constants";
import { Empty, ErrorBox, fmtDate, isOverdue, Loading, PageHeader, Panel, pct, primaryBtn, Score, StatCard, StatusBadge, useApi } from "@/components/performance/ui";
import { LineChart } from "@/components/performance/charts";

export default function MyPerformanceDashboard() {
  const { data, error, reload } = useApi("/me");
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const { reviews } = data; // newest month first
  const period = currentPeriod();
  const current = reviews.find((r) => r.period === period);
  const pending = reviews.filter((r) => SELF_EDITABLE.includes(r.status));
  const published = reviews.filter((r) => r.status === "Published");
  const latest = published[0];
  const trend = published.slice(0, 12).reverse();

  return (
    <div className="space-y-6">
      <PageHeader icon={LayoutDashboard} title="My Performance" subtitle={`Summary for ${periodLabel(period)}`} />

      {pending.map((r) => (
        <div key={r._id} className="flex flex-wrap items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <BellRing className="w-5 h-5 text-amber-700 shrink-0" />
          <p className="flex-1 min-w-48 text-sm font-medium text-amber-900">
            Your {periodLabel(r.period)} self-appraisal is {r.status === "Assigned" ? "waiting for you" : "saved as a draft"}.
            {r.dueDate && ` ${isOverdue(r) ? "It was due" : "Due"} ${fmtDate(r.dueDate)}.`}
          </p>
          <Link href={`/performance/my-appraisal?id=${r._id}`} className={primaryBtn}>{r.status === "Assigned" ? "Start" : "Continue"}</Link>
        </div>
      ))}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={CalendarCheck} label="Current appraisal status" value={current ? <StatusBadge status={current.status} /> : "Not assigned"} hint={periodLabel(period)} />
        <StatCard icon={Target} label="KPI achievement this month" value={pct(current?.achievement)} />
        <StatCard icon={Star} label="Latest published rating" value={latest ? latest.finalScore.toFixed(2) : "—"}
          hint={latest ? `${ratingLabel(latest.finalScore)} · ${periodLabel(latest.period)}` : "No results published yet"} />
        <StatCard icon={BellRing} label="Pending appraisals" value={pending.length} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title="This month's KPIs" action={current && <Link href={`/performance/my-appraisal?id=${current._id}`} className="text-sm font-semibold text-indigo-600">Open appraisal</Link>}>
          {current?.kpis.length ? (
            <ul className="divide-y divide-slate-100">
              {current.kpis.map((k) => (
                <li key={k._id} className="py-3 flex justify-between gap-4 text-sm">
                  <span className="font-medium text-slate-800">{k.title}</span>
                  <span className="text-slate-600 text-right">{k.actual ?? "—"} of {k.target} {k.unit}</span>
                </li>
              ))}
            </ul>
          ) : <Empty title={current ? "This appraisal has no KPIs" : "No appraisal assigned this month"} />}
        </Panel>
        <Panel title="My rating by month" subtitle="Published results, 1–5 scale">
          {trend.length ? (
            <LineChart label="My rating by month" max={5} step={1} labels={trend.map((r) => periodShort(r.period))} series={[{ name: "Rating", values: trend.map((r) => r.finalScore) }]} />
          ) : <Empty title="No results published yet" />}
        </Panel>
        {latest && (
          <Panel className="lg:col-span-2" title={`Latest HR feedback: ${periodLabel(latest.period)}`} action={<Score value={latest.finalScore} withLabel />}>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{latest.hrFeedback}</p>
          </Panel>
        )}
      </div>
    </div>
  );
}
