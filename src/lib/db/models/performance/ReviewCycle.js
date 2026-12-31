import mongoose from "mongoose";
import { formDefinition } from "./AppraisalForm";

const reviewCycleSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
  name: { type: String, required: true, trim: true },
  period: { type: String, required: true, match: /^\d{4}-(0[1-9]|1[0-2])$/ }, // "2027-01"
  dueDate: Date, // informational: late submissions are flagged, not blocked
  status: { type: String, enum: ["Open", "Closed"], default: "Open" },
  form: { type: mongoose.Schema.Types.ObjectId, ref: "AppraisalForm" },
  formTitle: String,
  ...formDefinition,
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

reviewCycleSchema.index({ organization: 1, period: -1 });

export default mongoose.models.ReviewCycle || mongoose.model("ReviewCycle", reviewCycleSchema);
