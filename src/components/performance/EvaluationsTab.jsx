"use client";

import { useState } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { HR_EDITABLE, REVIEW_STATUSES } from "@/lib/performance/constants";
import { api, Empty, ErrorBox, fmtDate, isOverdue, Loading, Panel, PersonCell, primaryBtn, Score, StatusBadge, Table, useApi } from "./ui";

export default function EvaluationsTab({ cycle, cyclePicker, reload }) {
  const { data, error, loading, reload: reloadReviews } = useApi(cycle ? `/reviews?cycle=${cycle._id}` : null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const reviews = data?.reviews || [];
  const finalized = reviews.filter((r) => r.status === "Finalized" && !r.isOwn);

  const run = async (fn, message) => {
    setBusy(true);
    try {
      await fn();
      toast.success(message);
      reloadReviews();
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };
  const publish = (list) =>
    window.confirm(`Publish ${list.length === 1 ? `${list[0].employeeInfo.name}'s result` : `${list.length} results`}? Employees will be notified, and published results can't be changed.`) &&
    run(() => api("/reviews/publish", { method: "POST", body: { ids: list.map((r) => r._id) } }), "Published. Employees have been notified.");

  return (
    <Panel title="Submissions and evaluations" subtitle="Track status, evaluate submitted appraisals, then finalize and publish" action={cyclePicker}>
      {!cycle ? <Empty title="Create a review cycle first" /> : error ? <ErrorBox message={error} onRetry={reloadReviews} /> : loading ? <Loading /> : (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex gap-2 flex-wrap">
              {["", ...REVIEW_STATUSES].map((s) => (
                <button key={s || "all"} type="button" onClick={() => setStatus(s)} aria-pressed={status === s}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition whitespace-nowrap ${
                    status === s ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                  {s || "All"} ({s ? reviews.filter((r) => r.status === s).length : reviews.length})
                </button>
              ))}
            </div>
            {finalized.length > 0 && (
              <button type="button" className={primaryBtn} disabled={busy} onClick={() => publish(finalized)}>
                <Send className="w-4 h-4" /> Publish all finalized ({finalized.length})
              </button>
            )}
          </div>
          <Table rows={reviews.filter((r) => !status || r.status === status)} empty={reviews.length ? "No reviews with this status" : "No employees assigned yet"} columns={[
            { label: "Employee", render: (r) => <PersonCell info={r.employeeInfo} /> },
            { label: "Status", render: (r) => <div className="flex items-center gap-2"><StatusBadge status={r.status} />{isOverdue(r) && <span className="text-xs font-semibold text-red-700">Overdue</span>}</div> },
            { label: "Submitted", render: (r) => <span className="whitespace-nowrap">{fmtDate(r.submittedAt)}</span> },
            { label: "Self score", right: true, render: (r) => <Score value={r.selfScore} /> },
            { label: "Final score", right: true, render: (r) => <Score value={r.finalScore} /> },
            { label: "Actions", render: (r) => r.isOwn ? <span className="text-xs text-slate-500">Your own review</span> : (
              <div className="flex gap-3 text-sm font-semibold text-indigo-600 whitespace-nowrap">
                {r.status === "Assigned" ? (
                  <button type="button" disabled={busy} className="text-red-600" onClick={() =>
                    window.confirm(`Unassign ${r.employeeInfo.name}?`) && run(() => api(`/reviews/${r._id}`, { method: "DELETE" }), "Unassigned")}>Unassign</button>
                ) : r.status !== "In Progress" && (
                  <Link href={`/performance/reviews/${r._id}`}>
                    {r.status === "Finalized" ? "Edit" : HR_EDITABLE.includes(r.status) ? "Evaluate" : "View"}
                  </Link>
                )}
                {r.status === "Finalized" && <button type="button" disabled={busy} onClick={() => publish([r])}>Publish</button>}
              </div>
            ) },
          ]} />
        </div>
      )}
    </Panel>
  );
}
