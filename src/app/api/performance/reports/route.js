/** GET /api/performance/reports?from=&to= — one row per evaluated review; the UI derives each report from these. */
import MonthlyReview from "@/lib/db/models/performance/MonthlyReview";
import { hrRoute, ownEmployeeId, periodRange } from "@/lib/performance/server";
import { averageAchievement, kpiAchievement } from "@/lib/performance/scoring";

export const dynamic = "force-dynamic";

export const GET = hrRoute(async (req) => {
  const rows = await MonthlyReview.find({
    organization: req.org._id,
    ...periodRange(new URL(req.url).searchParams),
    // An HR user's own result shows up only once it is published to them
    $or: [
      { status: "Published" },
      { status: "Finalized", employee: { $ne: ownEmployeeId(req.session) } },
    ],
  })
    .select("employee employeeInfo period status selfScore finalScore kpis hrFeedback improvementSuggestions")
    .sort({ period: 1, "employeeInfo.name": 1 })
    .lean();
  return {
    rows: rows.map((r) => ({
      ...r,
      achievement: averageAchievement(r.kpis),
      kpis: r.kpis.map((k) => ({
        _id: k._id, title: k.title, unit: k.unit, target: k.target, actual: k.actual,
        weightage: k.weightage, hrRating: k.hrRating, achievement: kpiAchievement(k),
      })),
    })),
  };
});
