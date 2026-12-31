/** GET /api/performance/me — all of the logged-in employee's own reviews, newest month first. */
import MonthlyReview from "@/lib/db/models/performance/MonthlyReview";
import { employeeRoute, employeeView } from "@/lib/performance/server";

export const dynamic = "force-dynamic";

export const GET = employeeRoute(async (req) => {
  if (!req.employeeRecordId) return { reviews: [] };
  const reviews = await MonthlyReview.find({ employee: req.employeeRecordId }).sort({ period: -1 }).lean();
  return { reviews: reviews.map(employeeView) };
});
