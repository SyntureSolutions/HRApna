"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ClipboardList, Hourglass, LayoutDashboard, Star, Target, Users } from "lucide-react";
import { periodLabel, periodShort, RATING_LABELS } from "@/lib/performance/constants";
import { Empty, ErrorBox, inputCls, Loading, PageHeader, Panel, pct, primaryBtn, StatCard, useApi } from "@/components/performance/ui";
import { BarChart, LineChart } from "@/components/performance/charts";

export default function PerformanceDashboard() {
  const [period, setPeriod] = useState("");
  const { data, error, loading, reload } = useApi(`/dashboard${period ? `?period=${period}` : ""}`);

  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const { stats: s, trend, distribution, departments, ownPending } = data;
  const rated = distribution.some(Boolean);
  const periods = [...new Set([data.period, ...data.periods])].sort().reverse();

  return (
    <div className={`space-y-6 ${loading ? "opacity-60" : ""}`}>
      <PageHeader icon={LayoutDashboard} title="Performance Dashboard" subtitle={`Overview for ${periodLabel(data.period)}`}>
        <select aria-label="Month" className={`${inputCls} !w-44 !bg-white`} value={data.period} onChange={(e) => setPeriod(e.target.value)}>
          {periods.map((p) => <option key={p} value={p}>{periodLabel(p)}</option>)}
        </select>
        <Link href="/performance/reviews" className={primaryBtn}>Manage reviews</Link>
      </PageHeader>

      {ownPending && (
        <Link href={`/performance/my-appraisal?id=${ownPending._id}`} className="block bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm font-medium text-amber-900">
          Your own self-appraisal for {periodLabel(ownPending.period)} is pending. Complete it →
        </Link>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Users} label="Total employees" value={s.totalEmployees} hint={`${s.assigned} assigned this month`} />
        <StatCard icon={Hourglass} label="Pending self-appraisals" value={s.pendingSelf} />
        <StatCard icon={ClipboardList} label="Pending HR evaluations" value={s.pendingHR} />
        <StatCard icon={CheckCircle2} label="Completed reviews" value={s.completed} hint={s.awaitingPublish ? `${s.awaitingPublish} not yet published` : undefined} />
        <StatCard icon={Star} label="Average rating" value={s.averageRating?.toFixed(2) ?? "—"} hint="out of 5" />
        <StatCard icon={Target} label="Average KPI achievement" value={pct(s.averageAchievement)} hint="submitted appraisals" />
      </div>

      {!s.assigned && (
        <Panel><Empty title={`No reviews assigned for ${periodLabel(data.period)}`}>
          <Link className="font-semibold text-indigo-600" href="/performance/reviews">Create a review cycle and assign employees →</Link>
        </Empty></Panel>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title="Average rating by month" subtitle="Last 12 reviewed months, 1–5 scale">
          {trend.length ? (
            <LineChart label="Average rating by month" max={5} step={1} labels={trend.map((t) => periodShort(t.period))}
              series={[{ name: "Average rating", values: trend.map((t) => t.average) }]} notes={trend.map((t) => ` ${t.count} reviewed`)} />
          ) : <Empty title="No completed reviews yet" />}
        </Panel>
        <Panel title="Rating distribution" subtitle={`Employees at each rating, ${periodLabel(data.period)}`}>
          {rated ? (
            <BarChart label="Employees at each rating" name="Employees" labels={[1, 2, 3, 4, 5].map((n) => `${n} – ${RATING_LABELS[n]}`)}
              values={distribution} horizontal />
          ) : <Empty title="No completed reviews this month" />}
        </Panel>
        {departments.length > 0 && (
          <Panel className="lg:col-span-2" title="Average rating by department" subtitle={periodLabel(data.period)}>
            <BarChart label="Average rating by department" name="Average rating" horizontal max={5} step={1}
              height={Math.max(120, departments.length * 44 + 40)}
              labels={departments.map((d) => d.name)} values={departments.map((d) => d.average)} notes={departments.map((d) => ` ${d.count} reviewed`)} />
          </Panel>
        )}
      </div>
    </div>
  );
}
