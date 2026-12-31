/** /api/performance/cycles — monthly review cycles (HR). */
import mongoose from "mongoose";
import AppraisalForm from "@/lib/db/models/performance/AppraisalForm";
import ReviewCycle from "@/lib/db/models/performance/ReviewCycle";
import MonthlyReview from "@/lib/db/models/performance/MonthlyReview";
import { ApiError, cleanText, hrRoute, parseDueDate, readBody } from "@/lib/performance/server";
import { isPeriod, periodLabel } from "@/lib/performance/constants";

export const dynamic = "force-dynamic";

export const GET = hrRoute(async (req) => {
  const [cycles, counts] = await Promise.all([
    ReviewCycle.find({ organization: req.org._id }).select("-kpis -categories").sort({ period: -1, createdAt: -1 }).lean(),
    MonthlyReview.aggregate([
      { $match: { organization: req.org._id } },
      { $group: { _id: { cycle: "$cycle", status: "$status" }, n: { $sum: 1 } } },
    ]),
  ]);
  const byCycle = {};
  counts.forEach(({ _id, n }) => ((byCycle[_id.cycle] ||= {})[_id.status] = n));
  return { cycles: cycles.map((c) => ({ ...c, counts: byCycle[c._id] || {} })) };
});

export const POST = hrRoute(async (req) => {
  const body = await readBody(req);
  if (!isPeriod(body.period)) throw new ApiError(400, "Select a valid month.");
  if (!mongoose.isValidObjectId(body.formId)) throw new ApiError(400, "Select an appraisal form.");
  const dueDate = parseDueDate(body.dueDate);
  const form = await AppraisalForm.findOne({ _id: body.formId, organization: req.org._id, isArchived: false })
    .select("-kpis._id -categories._id -categories.questions._id")
    .lean();
  if (!form) throw new ApiError(404, "Appraisal form not found.");

  const cycle = await ReviewCycle.create({
    organization: req.org._id,
    name: cleanText(body.name, 150) || `${periodLabel(body.period)} Review`,
    period: body.period,
    dueDate,
    form: form._id,
    formTitle: form.title,
    kpis: form.kpis,
    categories: form.categories,
    createdBy: req.session.id,
  });
  return { cycle };
});
