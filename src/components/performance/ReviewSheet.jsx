"use client";

import { kpiAchievement } from "@/lib/performance/scoring";
import { RATING_LABELS } from "@/lib/performance/constants";
import { inputCls, pct, RatingInput } from "./ui";

/** Editable values for every KPI/question, keyed by id. `field` is "self" or "hr". */
export function initialItems(review, field) {
  const items = {};
  for (const x of [...review.kpis, ...review.categories.flatMap((c) => c.questions)]) {
    items[x._id] = {
      rating: x[`${field}Rating`] ?? null,
      comment: x[`${field}Comment`] || "",
      ...(field === "self" && "target" in x && { actual: x.actual ?? "" }),
    };
  }
  return items;
}

/** The review with unsaved edits merged in, for live score previews. */
export function withItems(review, items, field) {
  const merge = (x) => ({ ...x, [`${field}Rating`]: items[x._id]?.rating ?? null });
  return {
    kpis: review.kpis.map(merge),
    categories: review.categories.map((c) => ({ ...c, questions: c.questions.map(merge) })),
  };
}

function Given({ title, rating, comment }) {
  return (
    <div className="bg-slate-50 rounded-xl p-3">
      <p className="text-xs font-semibold text-slate-500 mb-1">{title}</p>
      <p className="text-sm font-semibold text-slate-900">{rating ? `${rating} – ${RATING_LABELS[rating]}` : "Not rated"}</p>
      {comment && <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap break-words">{comment}</p>}
    </div>
  );
}

function Ratings({ item, name, mode, value, onChange }) {
  const editor = (title) => (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-slate-500">{title}</p>
      <RatingInput label={`${title}: ${name}`} value={value.rating} onChange={(rating) => onChange({ ...value, rating })} />
      <textarea
        rows={2} maxLength={3000} className={inputCls} placeholder="Comments (optional)" aria-label={`Comment: ${name}`}
        value={value.comment} onChange={(e) => onChange({ ...value, comment: e.target.value })}
      />
    </div>
  );
  if (mode === "self") return editor("Your rating");
  const showHR = mode === "hr" || item.hrRating;
  return (
    <div className={`grid gap-4 ${showHR ? "md:grid-cols-2" : ""}`}>
      <Given title="Self-rating" rating={item.selfRating} comment={item.selfComment} />
      {mode === "hr" ? editor("HR rating") : item.hrRating && <Given title="HR rating" rating={item.hrRating} comment={item.hrComment} />}
    </div>
  );
}

const Weight = ({ value }) => (
  <span className="shrink-0 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-full px-2.5 py-1">Weight {value}%</span>
);

const Fact = ({ label, children }) => (
  <div>
    <p className="text-xs font-semibold text-slate-500 mb-1">{label}</p>
    <div className="text-sm font-semibold text-slate-900">{children}</div>
  </div>
);

/** mode: "self" (employee edits) | "hr" (HR evaluates) | "read" */
export function KpiList({ review, mode, items = {}, onItem }) {
  if (!review.kpis.length) return <p className="text-sm text-slate-500">This appraisal has no KPIs.</p>;
  return (
    <div className="space-y-4">
      {review.kpis.map((k) => {
        const value = items[k._id];
        const actual = mode === "self" ? value.actual : k.actual;
        return (
          <div key={k._id} className="border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">{k.title}</h3>
                {k.description && <p className="text-sm text-slate-500 whitespace-pre-wrap">{k.description}</p>}
              </div>
              <Weight value={k.weightage} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <Fact label={`Target${k.direction === "lower" ? " (lower is better)" : ""}`}>{k.target} {k.unit}</Fact>
              <Fact label="Actual result">
                {mode === "self" ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number" min="0" step="any" className={`${inputCls} max-w-32`} aria-label={`Actual result: ${k.title}`}
                      value={actual} onChange={(e) => onItem(k._id, { ...value, actual: e.target.value })}
                    />
                    <span className="font-normal text-slate-500">{k.unit}</span>
                  </div>
                ) : actual !== null && actual !== undefined ? `${actual} ${k.unit || ""}` : "—"}
              </Fact>
              <Fact label="Achievement">{pct(kpiAchievement({ ...k, actual }))}</Fact>
            </div>
            <Ratings item={k} name={k.title} mode={mode} value={value} onChange={(v) => onItem(k._id, v)} />
          </div>
        );
      })}
    </div>
  );
}

export function CategoryList({ review, mode, items = {}, onItem }) {
  if (!review.categories.length) return <p className="text-sm text-slate-500">This appraisal has no questions.</p>;
  return (
    <div className="space-y-6">
      {review.categories.map((c) => (
        <div key={c._id} className="border border-slate-200 rounded-xl p-4">
          <div className="flex items-start justify-between gap-3 mb-4">
            <h3 className="font-semibold text-slate-900">{c.title}</h3>
            <Weight value={c.weightage} />
          </div>
          <div className="space-y-5">
            {c.questions.map((q, i) => (
              <div key={q._id} className={`space-y-3 ${i ? "border-t border-slate-100 pt-5" : ""}`}>
                <p className="text-sm font-medium text-slate-800">{i + 1}. {q.text}</p>
                <Ratings item={q} name={q.text} mode={mode} value={items[q._id]} onChange={(v) => onItem(q._id, v)} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function FeedbackBlock({ title, text }) {
  if (!text) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-slate-500 mb-1">{title}</p>
      <p className="text-sm text-slate-800 whitespace-pre-wrap break-words bg-slate-50 rounded-xl p-3">{text}</p>
    </div>
  );
}
