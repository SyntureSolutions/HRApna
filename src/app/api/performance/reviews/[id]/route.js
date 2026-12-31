/** /api/performance/reviews/:id — HR evaluation of one employee's month. */
import MonthlyReview from "@/lib/db/models/performance/MonthlyReview";
import { ApiError, cleanText, hrRoute, hrView, ownEmployeeId, parseRating, readBody } from "@/lib/performance/server";
import { weightedScore } from "@/lib/performance/scoring";
import { HR_EDITABLE } from "@/lib/performance/constants";
import { resolveActor } from "@/lib/support/ticketHelpers";

export const dynamic = "force-dynamic";

/** Nobody evaluates (or peeks at the evaluation of) their own review. */
function assertNotOwn(req, review) {
  if (String(review.employee) === ownEmployeeId(req.session)) {
    throw new ApiError(403, "You can't evaluate your own appraisal. Another HR user or the Org Admin must do it.");
  }
}

export const GET = hrRoute(async (req, { id }) => {
  const review = await MonthlyReview.findOne({ _id: id, organization: req.org._id }).lean();
  if (!review) throw new ApiError(404, "Review not found.");
  assertNotOwn(req, review);
  return { review: hrView(review) };
});

/**
 * Body: { action: "save"|"finalize", items: { [kpiOrQuestionId]: { rating, comment } },
 *         hrFeedback, improvementSuggestions }
 */
export const PUT = hrRoute(async (req, { id }) => {
  const body = await readBody(req);
  if (!["save", "finalize"].includes(body.action)) throw new ApiError(400, "Invalid action.");
  const review = await MonthlyReview.findOne({ _id: id, organization: req.org._id });
  if (!review) throw new ApiError(404, "Review not found.");
  assertNotOwn(req, review);
  if (!HR_EDITABLE.includes(review.status)) {
    throw new ApiError(409, review.status === "Published"
      ? "This review is already published and can't be changed."
      : "The employee hasn't submitted this appraisal yet.");
  }

  const items = body.items || {};
  for (const item of [...review.kpis, ...review.categories.flatMap((c) => c.questions)]) {
    const input = items[item._id];
    if (!input) continue;
    item.hrRating = parseRating(input.rating);
    item.hrComment = cleanText(input.comment);
  }
  review.hrFeedback = cleanText(body.hrFeedback);
  review.improvementSuggestions = cleanText(body.improvementSuggestions);

  if (body.action === "finalize") {
    const score = weightedScore(review, "hrRating");
    if (score === null) throw new ApiError(400, "Rate every KPI and question before finalizing.");
    if (!review.hrFeedback) throw new ApiError(400, "Add feedback for the employee before finalizing.");
    const actor = await resolveActor(req.session);
    review.finalScore = score;
    review.status = "Finalized";
    review.finalizedAt = new Date();
    review.evaluatedBy = { userId: actor.userId, name: actor.name };
  } else {
    // Editing a finalized review takes it back until it is finalized again
    review.finalScore = null;
    review.finalizedAt = undefined;
    review.status = "Under Review";
  }
  await review.save();
  return { review: hrView(review.toObject()) };
});

/** Unassign — only before the employee has started. */
export const DELETE = hrRoute(async (req, { id }) => {
  const res = await MonthlyReview.deleteOne({ _id: id, organization: req.org._id, status: "Assigned" });
  if (!res.deletedCount) throw new ApiError(409, "Only appraisals the employee hasn't started can be unassigned.");
  return { success: true };
});
