import mongoose from "mongoose";

/** What a form asks. Copied into each cycle, so editing a form never alters a running cycle. */
export const formDefinition = {
  kpis: [{
    title: { type: String, required: true, trim: true },
    description: String,
    target: { type: Number, required: true },
    unit: String,
    direction: { type: String, enum: ["higher", "lower"], default: "higher" },
    weightage: { type: Number, required: true, min: 0, max: 100 },
  }],
  categories: [{
    title: { type: String, required: true, trim: true },
    weightage: { type: Number, required: true, min: 0, max: 100 },
    questions: [{ text: { type: String, required: true, trim: true } }],
  }],
};

const appraisalFormSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  title: { type: String, required: true, trim: true },
  description: String,
  ...formDefinition,
  isArchived: { type: Boolean, default: false },
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

export default mongoose.models.AppraisalForm || mongoose.model("AppraisalForm", appraisalFormSchema);
