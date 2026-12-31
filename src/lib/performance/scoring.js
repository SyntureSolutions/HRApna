/** Pure scoring rules, shared by the API (authoritative) and the UI (live preview). */

const round2 = (n) => Math.round(n * 100) / 100;
const isRating = (v) => Number.isInteger(v) && v >= 1 && v <= 5;

/** Achievement can't exceed this, so one runaway KPI doesn't distort averages. */
export const MAX_ACHIEVEMENT = 200;

/** Actual vs target as a percentage; null until an actual is entered. */
export function kpiAchievement({ target, actual, direction }) {
  if (actual === null || actual === undefined || actual === "" || !(target > 0)) return null;
  const a = Number(actual);
  if (!Number.isFinite(a) || a < 0) return null;
  // "lower is better" (defects, delays): hitting the target is 100%, beating it is more
  const pct = direction === "lower" ? (a === 0 ? MAX_ACHIEVEMENT : (target / a) * 100) : (a / target) * 100;
  return round2(Math.min(MAX_ACHIEVEMENT, pct));
}

/** Plain mean of the KPI achievements that have an actual. */
export function averageAchievement(kpis = []) {
  const vals = kpis.map(kpiAchievement).filter((v) => v !== null);
  return vals.length ? round2(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
}

/**
 * Weighted score on the 1–5 scale. Every KPI counts by its own weightage; a
 * category counts by its weightage using the mean of its question ratings.
 * @param {"hrRating"|"selfRating"} field
 * @returns {number|null} null while any item is still unrated
 */
export function weightedScore({ kpis = [], categories = [] }, field) {
  let sum = 0;
  let weight = 0;
  for (const k of kpis) {
    if (!isRating(k[field])) return null;
    sum += k[field] * k.weightage;
    weight += k.weightage;
  }
  for (const c of categories) {
    if (!c.questions?.length || c.questions.some((q) => !isRating(q[field]))) return null;
    sum += (c.questions.reduce((a, q) => a + q[field], 0) / c.questions.length) * c.weightage;
    weight += c.weightage;
  }
  return weight ? round2(sum / weight) : null;
}

export const totalWeightage = ({ kpis = [], categories = [] }) =>
  round2([...kpis, ...categories].reduce((a, x) => a + (Number(x.weightage) || 0), 0));

/** Validates a form definition. Returns { form } cleaned for storage, or { error }. */
export function validateForm(body = {}) {
  const str = (v, max) => String(v ?? "").trim().slice(0, max);
  const title = str(body.title, 150);
  if (!title) return { error: "Form title is required." };

  const kpis = (Array.isArray(body.kpis) ? body.kpis : []).map((k) => ({
    title: str(k.title, 200),
    description: str(k.description, 1000),
    target: Number(k.target),
    unit: str(k.unit, 30),
    direction: k.direction === "lower" ? "lower" : "higher",
    weightage: Number(k.weightage),
  }));
  const categories = (Array.isArray(body.categories) ? body.categories : []).map((c) => ({
    title: str(c.title, 200),
    weightage: Number(c.weightage),
    questions: (Array.isArray(c.questions) ? c.questions : [])
      .map((q) => ({ text: str(q.text, 500) }))
      .filter((q) => q.text),
  }));

  if (!kpis.length && !categories.length) return { error: "Add at least one KPI or category." };
  if (kpis.length > 50 || categories.length > 50 || categories.some((c) => c.questions.length > 50)) {
    return { error: "A form can have at most 50 KPIs, 50 categories and 50 questions per category." };
  }
  for (const k of kpis) {
    if (!k.title) return { error: "Every KPI needs a name." };
    if (!(k.target > 0) || !Number.isFinite(k.target)) return { error: `KPI "${k.title}" needs a target greater than 0.` };
  }
  for (const c of categories) {
    if (!c.title) return { error: "Every category needs a name." };
    if (!c.questions.length) return { error: `Category "${c.title}" needs at least one question.` };
  }
  for (const x of [...kpis, ...categories]) {
    if (!(x.weightage > 0 && x.weightage <= 100)) return { error: `"${x.title}" needs a weightage between 1 and 100.` };
  }
  const total = totalWeightage({ kpis, categories });
  if (total !== 100) return { error: `Weightages must add up to 100% (currently ${total}%).` };

  return { form: { title, description: str(body.description, 1000), kpis, categories } };
}
