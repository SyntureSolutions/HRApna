/** PUT /api/performance/me/:id — save a draft of, or submit, the employee's own self-appraisal. */
import MonthlyReview from "@/lib/db/models/performance/MonthlyReview";
import ReviewCycle from "@/lib/db/models/performance/ReviewCycle";
import { ApiError, cleanText, employeeRoute, employeeView, notifyHR, parseRating, readBody } from "@/lib/performance/server";
import { weightedScore } from "@/lib/performance/scoring";
import { periodLabel, SELF_EDITABLE } from "@/lib/performance/constants";

function parseActual(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new ApiError(400, "Actual results must be 0 or more.");
  return n;
}

/** Body: { action: "save"|"submit", items: { [kpiOrQuestionId]: { rating, comment, actual? } }, employeeComment } */
export const PUT = employeeRoute(async (req, { id }) => {
  const body = await readBody(req);
  if (!["save", "submit"].includes(body.action)) throw new ApiError(400, "Invalid action.");
  const review = req.employeeRecordId && (await MonthlyReview.findOne({ _id: id, employee: req.employeeRecordId }));
  if (!review) throw new ApiError(404, "Appraisal not found.");
  if (!SELF_EDITABLE.includes(review.status)) throw new ApiError(409, "You have already submitted this appraisal.");
  const cycle = await ReviewCycle.findById(review.cycle).select("status").lean();
  if (cycle?.status !== "Open") throw new ApiError(409, "This review cycle is closed. Please contact HR.");

  const items = body.items || {};
  for (const k of review.kpis) {
    const input = items[k._id];
    if (!input) continue;
    k.actual = parseActual(input.actual);
    k.selfRating = parseRating(input.rating);
    k.selfComment = cleanText(input.comment);
  }
  for (const q of review.categories.flatMap((c) => c.questions)) {
    const input = items[q._id];
    if (!input) continue;
    q.selfRating = parseRating(input.rating);
    q.selfComment = cleanText(input.comment);
  }
  review.employeeComment = cleanText(body.employeeComment);

  if (body.action === "submit") {
    if (review.kpis.some((k) => k.actual === null)) throw new ApiError(400, "Enter the actual result for every KPI before submitting.");
    const score = weightedScore(review, "selfRating");
    if (score === null) throw new ApiError(400, "Give a self-rating for every KPI and question before submitting.");
    review.selfScore = score;
    review.status = "Submitted";
    review.submittedAt = new Date();
  } else {
    review.status = "In Progress";
  }
  await review.save();

  if (body.action === "submit") {
    await notifyHR(review.organization, {
      title: "Self-appraisal submitted",
      message: `${review.employeeInfo.name} submitted the ${periodLabel(review.period)} self-appraisal for evaluation.`,
      link: `/performance/reviews/${review._id}`,
    });
  }
  return { review: employeeView(review.toObject()) };
});
