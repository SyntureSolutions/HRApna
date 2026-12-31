"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ClipboardList, Loader2, MessageSquare, Save, Send, Target } from "lucide-react";
import { toast } from "sonner";
import { periodLabel, SELF_EDITABLE } from "@/lib/performance/constants";
import { weightedScore } from "@/lib/performance/scoring";
import { api, Empty, ErrorBox, fmtDate, inputCls, isOverdue, Loading, PageHeader, Panel, pct, primaryBtn, Score, secondaryBtn, StatusBadge, TabBar, useApi } from "@/components/performance/ui";
import { CategoryList, FeedbackBlock, initialItems, KpiList, withItems } from "@/components/performance/ReviewSheet";

const TABS = [
  { id: "kpis", label: "KPIs & Achievements", icon: Target },
  { id: "self", label: "Self-Appraisal", icon: ClipboardList },
  { id: "feedback", label: "HR Feedback", icon: MessageSquare },
];

function Appraisal({ review, onSaved, onDirty }) {
  const editable = SELF_EDITABLE.includes(review.status);
  const published = review.status === "Published";
  const [tab, setTab] = useState(published ? "feedback" : "kpis");
  const [items, setItems] = useState(() => initialItems(review, "self"));
  const [comment, setComment] = useState(review.employeeComment || "");
  const [busy, setBusy] = useState(null);

  const mode = editable ? "self" : "read";
  const onItem = (id, value) => { setItems((all) => ({ ...all, [id]: value })); onDirty(true); };
  const score = editable ? weightedScore(withItems(review, items, "self"), "selfRating") : review.selfScore;

  const act = async (action) => {
    if (action === "submit") {
      // Take the employee to the tab that still has gaps
      if (review.kpis.some((k) => items[k._id].actual === "" || !items[k._id].rating)) {
        setTab("kpis");
        return toast.error("Enter the actual result and a rating for every KPI.");
      }
      if (score === null) {
        setTab("self");
        return toast.error("Give a rating for every question.");
      }
      if (!window.confirm("Submit your appraisal to HR? You can't change it afterwards.")) return;
    }
    setBusy(action);
    try {
      const saved = await api(`/me/${review._id}`, { method: "PUT", body: { action, items, employeeComment: comment } });
      onDirty(false);
      toast.success(action === "submit" ? "Submitted to HR for evaluation" : "Draft saved");
      onSaved(saved.review);
    } catch (err) {
      toast.error(err.message);
    }
    setBusy(null);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
        <StatusBadge status={review.status} />
        <span className="text-slate-600">Due: <b className={isOverdue(review) ? "text-red-700" : "text-slate-900"}>{fmtDate(review.dueDate)}{isOverdue(review) && " (overdue)"}</b></span>
        <span className="text-slate-600">Self score: <Score value={score} /></span>
        {!editable && <span className="text-slate-600">KPI achievement: <b className="text-slate-900">{pct(review.achievement)}</b></span>}
        {published && <span className="text-slate-600">Final score: <Score value={review.finalScore} withLabel /></span>}
      </div>

      <TabBar tabs={TABS} value={tab} onChange={setTab} />

      {tab === "kpis" && (
        <Panel title="Monthly KPIs" subtitle={editable ? "Enter what you achieved and rate yourself from 1 to 5" : undefined}>
          <KpiList review={review} mode={mode} items={items} onItem={onItem} />
        </Panel>
      )}
      {tab === "self" && (
        <Panel title="Self-appraisal" subtitle={editable ? "Rate yourself from 1 to 5 on each question" : undefined}>
          <CategoryList review={review} mode={mode} items={items} onItem={onItem} />
          <div className="mt-5">
            {editable ? (
              <label className="block"><span className="block text-xs font-semibold text-slate-600 mb-1">Overall comments (optional)</span>
                <textarea rows={4} maxLength={3000} className={inputCls} value={comment} onChange={(e) => { setComment(e.target.value); onDirty(true); }} /></label>
            ) : <FeedbackBlock title="Overall comments" text={review.employeeComment} />}
          </div>
        </Panel>
      )}
      {tab === "feedback" && (
        <Panel title="HR feedback">
          {published ? (
            <div className="space-y-4">
              <p className="text-lg"><Score value={review.finalScore} withLabel /></p>
              <FeedbackBlock title="Feedback" text={review.hrFeedback} />
              <FeedbackBlock title="Improvement suggestions" text={review.improvementSuggestions} />
              <p className="text-xs text-slate-500">Published {fmtDate(review.publishedAt)}. HR&apos;s rating for each KPI and question is in the other two tabs.</p>
            </div>
          ) : <Empty title="Not published yet">{editable ? "Submit your self-appraisal first." : "HR is evaluating your appraisal. You'll be notified when the result is published."}</Empty>}
        </Panel>
      )}

      {editable && (
        <div className="sticky bottom-4 bg-white border border-slate-200 shadow-lg rounded-2xl p-4 flex flex-wrap justify-end gap-2">
          <button type="button" className={secondaryBtn} disabled={!!busy} onClick={() => act("save")}>
            {busy === "save" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save draft</button>
          <button type="button" className={primaryBtn} disabled={!!busy} onClick={() => act("submit")}>
            {busy === "submit" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Submit to HR</button>
        </div>
      )}
    </div>
  );
}

function MonthlyAppraisal() {
  const router = useRouter();
  const params = useSearchParams();
  const { data, error, reload } = useApi("/me");
  const [saved, setSaved] = useState({}); // reviews returned by save/submit, newer than `data`
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const reviews = data.reviews.map((r) => saved[r._id] || r);
  // Default to the oldest appraisal still to be filled in, else the newest month
  const review = reviews.find((r) => r._id === params.get("id")) || reviews.findLast((r) => SELF_EDITABLE.includes(r.status)) || reviews[0];

  return (
    <div className="space-y-6">
      <PageHeader icon={ClipboardList} title="Monthly Appraisal" subtitle={review ? periodLabel(review.period) : "Your KPIs and self-appraisal"}>
        {reviews.length > 1 && (
          <select aria-label="Appraisal month" className={`${inputCls} !w-52 !bg-white`} value={review._id} onChange={(e) => {
            if (dirty && !window.confirm("You have unsaved changes. Leave without saving?")) return;
            setDirty(false);
            router.replace(`/performance/my-appraisal?id=${e.target.value}`);
          }}>
            {reviews.map((r) => <option key={r._id} value={r._id}>{periodLabel(r.period)}</option>)}
          </select>
        )}
      </PageHeader>
      {review ? (
        <Appraisal key={`${review._id}-${SELF_EDITABLE.includes(review.status)}`} review={review} onDirty={setDirty}
          onSaved={(r) => {
            setSaved((s) => ({ ...s, [r._id]: r }));
            // Stay on this month after submitting
            router.replace(`/performance/my-appraisal?id=${r._id}`, { scroll: false });
          }} />
      ) : <Panel><Empty title="No appraisals assigned yet">You&apos;ll be notified when HR assigns your monthly review.</Empty></Panel>}
    </div>
  );
}

export default function MonthlyAppraisalPage() {
  return <Suspense fallback={<Loading />}><MonthlyAppraisal /></Suspense>;
}
