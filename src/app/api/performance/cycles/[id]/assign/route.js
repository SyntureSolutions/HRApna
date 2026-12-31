/** POST /api/performance/cycles/:id/assign — { employeeIds?: [], departments?: [] } */
import mongoose from "mongoose";
import Employee from "@/lib/db/models/payroll/Employee";
import ReviewCycle from "@/lib/db/models/performance/ReviewCycle";
import MonthlyReview from "@/lib/db/models/performance/MonthlyReview";
import { ApiError, hrRoute, notifyEmployees, orgEmployeeFilter, readBody } from "@/lib/performance/server";
import { periodLabel } from "@/lib/performance/constants";

export const POST = hrRoute(async (req, { id }) => {
  const body = await readBody(req);
  const ids = (Array.isArray(body.employeeIds) ? body.employeeIds : []).filter((x) => mongoose.isValidObjectId(x));
  const departments = (Array.isArray(body.departments) ? body.departments : []).map(String);
  if (!ids.length && !departments.length) throw new ApiError(400, "Select at least one employee or department.");

  const cycle = await ReviewCycle.findOne({ _id: id, organization: req.org._id }).lean();
  if (!cycle) throw new ApiError(404, "Review cycle not found.");
  if (cycle.status === "Closed") throw new ApiError(409, "This review cycle is closed.");

  const employees = await Employee.find({
    $and: [
      orgEmployeeFilter(req.org),
      { $or: [{ _id: { $in: ids } }, { "jobDetails.department": { $in: departments } }] },
    ],
  }).select("employeeId personalDetails.firstName personalDetails.lastName personalDetails.email jobDetails.department jobDetails.designation").lean();

  const withoutIds = ({ _id, ...rest }) => rest;
  await MonthlyReview.init(); // the unique index must exist before the first insert
  const taken = new Set(
    (await MonthlyReview.distinct("employee", { period: cycle.period, employee: { $in: employees.map((e) => e._id) } })).map(String)
  );
  const docs = employees.filter((e) => !taken.has(String(e._id))).map((e) => ({
    organization: req.org._id,
    cycle: cycle._id,
    cycleName: cycle.name,
    period: cycle.period,
    dueDate: cycle.dueDate,
    employee: e._id,
    employeeInfo: {
      name: `${e.personalDetails?.firstName || ""} ${e.personalDetails?.lastName || ""}`.trim(),
      code: e.employeeId,
      department: e.jobDetails?.department,
      designation: e.jobDetails?.designation,
    },
    kpis: cycle.kpis.map(withoutIds),
    categories: cycle.categories.map((c) => ({ ...withoutIds(c), questions: c.questions.map(withoutIds) })),
  }));

  // The unique (employee, period) index also catches anyone assigned by a concurrent request
  let created;
  try {
    created = await MonthlyReview.insertMany(docs, { ordered: false });
  } catch (err) {
    const failures = [].concat(err.writeErrors || []);
    if (!failures.length || failures.some((f) => (f.code ?? f.err?.code) !== 11000)) throw err;
    created = err.insertedDocs || [];
  }

  const byId = new Map(employees.map((e) => [String(e._id), e]));
  await notifyEmployees(req.org, created.map((r) => ({
    employee: byId.get(String(r.employee)),
    title: `${periodLabel(cycle.period)} appraisal assigned`,
    message: `Please complete your self-appraisal for ${periodLabel(cycle.period)}${
      cycle.dueDate ? ` by ${new Date(cycle.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}` : ""
    }.`,
    link: `/performance/my-appraisal?id=${r._id}`,
  })));

  return { assigned: created.length, skipped: employees.length - created.length };
});
