/** /api/performance/forms — appraisal form builder (HR). */
import AppraisalForm from "@/lib/db/models/performance/AppraisalForm";
import { ApiError, hrRoute, readBody } from "@/lib/performance/server";
import { validateForm } from "@/lib/performance/scoring";

export const dynamic = "force-dynamic";

export const GET = hrRoute(async (req) => ({
  forms: await AppraisalForm.find({ organization: req.org._id, isArchived: false }).sort({ updatedAt: -1 }).lean(),
}));

export const POST = hrRoute(async (req) => {
  const { form, error } = validateForm(await readBody(req));
  if (error) throw new ApiError(400, error);
  return { form: await AppraisalForm.create({ ...form, organization: req.org._id, createdBy: req.session.id }) };
});
