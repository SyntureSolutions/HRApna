/** POST /api/performance/reviews/publish — { ids: [] }. Publishes finalized reviews and notifies the employees. */
import mongoose from "mongoose";
import Employee from "@/lib/db/models/payroll/Employee";
import MonthlyReview from "@/lib/db/models/performance/MonthlyReview";
import { ApiError, hrRoute, notifyEmployees, ownEmployeeId, readBody } from "@/lib/performance/server";
import { periodLabel } from "@/lib/performance/constants";

export const POST = hrRoute(async (req) => {
  const { ids } = await readBody(req);
  const valid = (Array.isArray(ids) ? ids : []).filter((x) => mongoose.isValidObjectId(x));
  if (!valid.length) throw new ApiError(400, "Select at least one finalized review.");

  const candidates = await MonthlyReview.find({
    _id: { $in: valid },
    organization: req.org._id,
    status: "Finalized",
    employee: { $ne: ownEmployeeId(req.session) },
  }).select("_id employee period").lean();

  // Flip one at a time so that concurrent publishes never notify twice
  const published = [];
  for (const r of candidates) {
    const res = await MonthlyReview.updateOne(
      { _id: r._id, status: "Finalized" },
      { $set: { status: "Published", publishedAt: new Date() }, $inc: { __v: 1 } }
    );
    if (res.modifiedCount) published.push(r);
  }
  if (!published.length) throw new ApiError(409, "Only finalized reviews can be published.");

  const employees = await Employee.find({ _id: { $in: published.map((r) => r.employee) } })
    .select("employeeId personalDetails.email").lean();
  const byId = new Map(employees.map((e) => [String(e._id), e]));
  await notifyEmployees(req.org, published.filter((r) => byId.has(String(r.employee))).map((r) => ({
    employee: byId.get(String(r.employee)),
    title: `${periodLabel(r.period)} performance result published`,
    message: `Your performance rating and HR feedback for ${periodLabel(r.period)} are now available.`,
    link: `/performance/my-appraisal?id=${r._id}`,
  })));
  return { published: published.length };
});
