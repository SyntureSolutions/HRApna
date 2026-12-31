import ReviewCycle from "@/lib/db/models/performance/ReviewCycle";
import MonthlyReview from "@/lib/db/models/performance/MonthlyReview";
import { ApiError, hrRoute, readBody } from "@/lib/performance/server";

/** Close or reopen a cycle. A closed cycle takes no new assignments or submissions. */
export const PATCH = hrRoute(async (req, { id }) => {
  const { status } = await readBody(req);
  if (!["Open", "Closed"].includes(status)) throw new ApiError(400, "Invalid status.");
  const cycle = await ReviewCycle.findOneAndUpdate(
    { _id: id, organization: req.org._id }, { $set: { status } }, { new: true }
  ).select("-kpis -categories").lean();
  if (!cycle) throw new ApiError(404, "Review cycle not found.");
  return { cycle };
});

export const DELETE = hrRoute(async (req, { id }) => {
  if (await MonthlyReview.exists({ cycle: id, organization: req.org._id })) {
    throw new ApiError(409, "This cycle has assigned employees. Close it instead of deleting it.");
  }
  const res = await ReviewCycle.deleteOne({ _id: id, organization: req.org._id });
  if (!res.deletedCount) throw new ApiError(404, "Review cycle not found.");
  return { success: true };
});
