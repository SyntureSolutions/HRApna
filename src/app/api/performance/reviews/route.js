/** GET /api/performance/reviews?cycle= — review status tracking (HR). */
import mongoose from "mongoose";
import MonthlyReview from "@/lib/db/models/performance/MonthlyReview";
import { ApiError, hrRoute, ownEmployeeId } from "@/lib/performance/server";

export const dynamic = "force-dynamic";

export const GET = hrRoute(async (req) => {
  const cycle = new URL(req.url).searchParams.get("cycle");
  if (!mongoose.isValidObjectId(cycle)) throw new ApiError(400, "Select a review cycle.");
  const own = ownEmployeeId(req.session);
  const reviews = await MonthlyReview.find({ organization: req.org._id, cycle })
    .select("employee employeeInfo status dueDate submittedAt publishedAt selfScore finalScore")
    .sort({ "employeeInfo.name": 1 })
    .lean();
  return {
    reviews: reviews.map((r) => {
      const isOwn = String(r.employee) === own;
      return { ...r, isOwn, finalScore: isOwn && r.status !== "Published" ? null : r.finalScore };
    }),
  };
});
