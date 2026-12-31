/** GET /api/performance/dashboard?period=YYYY-MM — HR monthly overview and trends. */
import Employee from "@/lib/db/models/payroll/Employee";
import MonthlyReview from "@/lib/db/models/performance/MonthlyReview";
import ReviewCycle from "@/lib/db/models/performance/ReviewCycle";
import { hrRoute, orgEmployeeFilter, ownEmployeeId } from "@/lib/performance/server";
import { averageAchievement } from "@/lib/performance/scoring";
import { currentPeriod, isPeriod, SELF_EDITABLE } from "@/lib/performance/constants";

export const dynamic = "force-dynamic";

const mean = (list) => (list.length ? Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 100) / 100 : null);

export const GET = hrRoute(async (req) => {
  const organization = req.org._id;
  const periods = (await ReviewCycle.distinct("period", { organization })).sort().reverse();
  const asked = new URL(req.url).searchParams.get("period");
  // Without an explicit month: this month if it has a cycle, else the latest that does
  const now = currentPeriod();
  const period = isPeriod(asked) ? asked : periods.includes(now) ? now : periods[0] || now;

  const [totalEmployees, reviews, trendRows, own] = await Promise.all([
    Employee.countDocuments(orgEmployeeFilter(req.org)),
    MonthlyReview.find({ organization, period })
      .select("status finalScore dueDate submittedAt employeeInfo kpis.target kpis.actual kpis.direction").lean(),
    MonthlyReview.aggregate([
      { $match: { organization, finalScore: { $ne: null }, period: { $lte: period } } },
      { $group: { _id: "$period", average: { $avg: "$finalScore" }, count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
      { $limit: 12 },
    ]),
    MonthlyReview.findOne({ employee: ownEmployeeId(req.session), status: { $in: SELF_EDITABLE } }).select("period").lean(),
  ]);

  const count = (...s) => reviews.filter((r) => s.includes(r.status)).length;
  const scored = reviews.filter((r) => r.finalScore !== null);
  const byDept = {};
  scored.forEach((r) => (byDept[r.employeeInfo?.department || "Unassigned"] ||= []).push(r.finalScore));

  return {
    period,
    periods,
    stats: {
      totalEmployees,
      assigned: reviews.length,
      pendingSelf: count("Assigned", "In Progress"),
      pendingHR: count("Submitted", "Under Review"),
      completed: count("Finalized", "Published"),
      awaitingPublish: count("Finalized"),
      averageRating: mean(scored.map((r) => r.finalScore)),
      averageAchievement: mean(
        reviews.filter((r) => r.submittedAt).map((r) => averageAchievement(r.kpis)).filter((v) => v !== null)
      ),
    },
    distribution: [1, 2, 3, 4, 5].map((n) => scored.filter((r) => Math.round(r.finalScore) === n).length),
    departments: Object.entries(byDept)
      .map(([name, s]) => ({ name, average: mean(s), count: s.length }))
      .sort((a, b) => b.average - a.average),
    trend: trendRows.reverse().map((t) => ({ period: t._id, average: Math.round(t.average * 100) / 100, count: t.count })),
    ownPending: own,
  };
});
