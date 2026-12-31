import AppraisalForm from "@/lib/db/models/performance/AppraisalForm";
import { ApiError, hrRoute, readBody } from "@/lib/performance/server";
import { validateForm } from "@/lib/performance/scoring";

export const PUT = hrRoute(async (req, { id }) => {
  const { form, error } = validateForm(await readBody(req));
  if (error) throw new ApiError(400, error);
  const updated = await AppraisalForm.findOneAndUpdate(
    { _id: id, organization: req.org._id, isArchived: false },
    { $set: form },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) throw new ApiError(404, "Form not found.");
  return { form: updated };
});

/** Archives rather than deletes; cycles keep their own copy of the form either way. */
export const DELETE = hrRoute(async (req, { id }) => {
  const res = await AppraisalForm.updateOne({ _id: id, organization: req.org._id }, { $set: { isArchived: true } });
  if (!res.matchedCount) throw new ApiError(404, "Form not found.");
  return { success: true };
});
