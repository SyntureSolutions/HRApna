/** Shared by the performance API and UI — keep free of server-only imports. */

// Lifecycle of one employee's monthly review
export const REVIEW_STATUSES = ["Assigned", "In Progress", "Submitted", "Under Review", "Finalized", "Published"];
export const SELF_EDITABLE = ["Assigned", "In Progress"];
export const HR_EDITABLE = ["Submitted", "Under Review", "Finalized"];

export const HR_ROLES = ["hr", "admin", "org_admin"];

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const RATING_LABELS = {
  1: "Unsatisfactory",
  2: "Needs Improvement",
  3: "Meets Expectations",
  4: "Exceeds Expectations",
  5: "Outstanding",
};

export const ratingLabel = (score) =>
  score ? RATING_LABELS[Math.min(5, Math.max(1, Math.round(score)))] : "Not rated";

/** "2027-01" → "January 2027" */
export function periodLabel(period) {
  const [y, m] = String(period || "").split("-");
  return MONTHS[Number(m) - 1] ? `${MONTHS[Number(m) - 1]} ${y}` : "—";
}

/** "2027-01" → "Jan 27" (chart axes) */
export function periodShort(period) {
  const [y, m] = String(period || "").split("-");
  return MONTHS[Number(m) - 1] ? `${MONTHS[Number(m) - 1].slice(0, 3)} ${y.slice(2)}` : "—";
}

export const isPeriod = (p) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(p || ""));

/** Current calendar month as "YYYY-MM", in India time wherever the server runs. */
export const currentPeriod = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" })
    .format(new Date())
    .slice(0, 7);
