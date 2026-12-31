"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ClipboardCheck, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { HR_EDITABLE, periodLabel } from "@/lib/performance/constants";
import { weightedScore } from "@/lib/performance/scoring";
import { api, ErrorBox, inputCls, Loading, PageHeader, Panel, pct, primaryBtn, Score, secondaryBtn, StatusBadge, useApi } from "@/components/performance/ui";
import { CategoryList, FeedbackBlock, initialItems, KpiList, withItems } from "@/components/performance/ReviewSheet";

function Evaluation({ initial }) {
  const router = useRouter();
  const [review, setReview] = useState(initial);
  const [items, setItems] = useState(() => initialItems(initial, "hr"));
  const [hrFeedback, setFeedback] = useState(initial.hrFeedback || "");
  const [improvementSuggestions, setSuggestions] = useState(initial.improvementSuggestions || "");
  const [busy, setBusy] = useState(null);

  const editable = HR_EDITABLE.includes(review.status);
  const mode = editable ? "hr" : "read";
  const back = `/performance/reviews?tab=evaluations&cycle=${review.cycle}`;
  const score = editable ? weightedScore(withItems(review, items, "hr"), "hrRating") : review.finalScore;
  const onItem = (id, value) => setItems((all) => ({ ...all, [id]: value }));

  const act = async (action) => {
    setBusy(action);
    try {
      const body = { items, hrFeedback, improvementSuggestions };
      if (action === "publish") {
        // Finalize first, so what is published is exactly what is on screen
        const saved = await api(`/reviews/${review._id}`, { method: "PUT", body: { ...body, action: "finalize" } });
        setReview(saved.review);
        await api("/reviews/publish", { method: "POST", body: { ids: [review._id] } });
        toast.success(`Published. ${review.employeeInfo.name} has been notified.`);
        router.push(back);
        return;
      }
      const saved = await api(`/reviews/${review._id}`, { method: "PUT", body: { ...body, action } });
      setReview(saved.review);
      toast.success(action === "finalize" ? "Finalized. Publish it when you're ready to share it." : "Evaluation saved");
    } catch (err) {
      toast.error(err.message);
    }
    setBusy(null);
  };

  return (
    <div className="space-y-6">
      <Link href={back} className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600"><ArrowLeft className="w-4 h-4" /> Back to reviews</Link>
      <PageHeader icon={ClipboardCheck} title={review.employeeInfo.name}
        subtitle={[review.employeeInfo.code, review.employeeInfo.designation, review.employeeInfo.department, periodLabel(review.period)].filter(Boolean).join(" · ")}>
        <StatusBadge status={review.status} />
      </PageHeader>

      {["Assigned", "In Progress"].includes(review.status) ? (
        <Panel>The employee hasn&apos;t submitted this self-appraisal yet.</Panel>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Panel><p className="text-sm text-slate-500">Employee self score</p><p className="text-lg"><Score value={review.selfScore} withLabel /></p></Panel>
            <Panel><p className="text-sm text-slate-500">KPI achievement</p><p className="text-lg font-bold text-slate-900">{pct(review.achievement)}</p></Panel>
            <Panel><p className="text-sm text-slate-500">Weighted final score</p><p className="text-lg"><Score value={score} withLabel /></p>
              {editable && score === null && <p className="text-xs text-slate-500">Shown once every item is rated</p>}</Panel>
          </div>
          <Panel title="KPIs"><KpiList review={review} mode={mode} items={items} onItem={onItem} /></Panel>
          <Panel title="Self-appraisal questions"><CategoryList review={review} mode={mode} items={items} onItem={onItem} /></Panel>
          <Panel title="Overall feedback">
            <div className="space-y-4">
              <FeedbackBlock title="Employee's comments" text={review.employeeComment} />
              {editable ? (
                <>
                  <label className="block"><span className="block text-xs font-semibold text-slate-600 mb-1">Feedback for the employee</span>
                    <textarea rows={4} maxLength={3000} className={inputCls} value={hrFeedback} onChange={(e) => setFeedback(e.target.value)} /></label>
                  <label className="block"><span className="block text-xs font-semibold text-slate-600 mb-1">Improvement suggestions</span>
                    <textarea rows={4} maxLength={3000} className={inputCls} value={improvementSuggestions} onChange={(e) => setSuggestions(e.target.value)} /></label>
                </>
              ) : (
                <>
                  <FeedbackBlock title="HR feedback" text={review.hrFeedback} />
                  <FeedbackBlock title="Improvement suggestions" text={review.improvementSuggestions} />
                </>
              )}
              {review.evaluatedBy?.name && <p className="text-xs text-slate-500">Evaluated by {review.evaluatedBy.name}</p>}
            </div>
          </Panel>
          {editable && (
            <div className="sticky bottom-4 bg-white border border-slate-200 shadow-lg rounded-2xl p-4 pr-20 flex flex-wrap justify-end gap-2">
              <button type="button" className={secondaryBtn} disabled={!!busy} onClick={() => act("save")}>
                {busy === "save" && <Loader2 className="w-4 h-4 animate-spin" />} Save draft</button>
              <button type="button" className={secondaryBtn} disabled={!!busy} onClick={() => act("finalize")}>
                {busy === "finalize" && <Loader2 className="w-4 h-4 animate-spin" />} Finalize</button>
              <button type="button" className={primaryBtn} disabled={!!busy} onClick={() =>
                window.confirm("Finalize and publish this result? The employee will be notified and it can't be changed afterwards.") && act("publish")}>
                {busy === "publish" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Finalize &amp; publish</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function EvaluationPage() {
  const { id } = useParams();
  const { data, error, reload } = useApi(`/reviews/${id}`);
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Loading />;
  return <Evaluation key={id} initial={data.review} />;
}
