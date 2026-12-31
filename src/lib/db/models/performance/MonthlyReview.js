import mongoose from "mongoose";
import { REVIEW_STATUSES } from "@/lib/performance/constants";

const rating = { type: Number, min: 1, max: 5, default: null };

const monthlyReviewSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
  cycle: { type: mongoose.Schema.Types.ObjectId, ref: "ReviewCycle", required: true, index: true },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
  // Snapshot, so past reports stay correct after a transfer or exit
  employeeInfo: { name: String, code: String, department: String, designation: String },
  cycleName: String,
  period: { type: String, required: true },
  dueDate: Date,
  status: { type: String, enum: REVIEW_STATUSES, default: "Assigned" },

  kpis: [{
    title: String,
    description: String,
    target: Number,
    unit: String,
    direction: String,
    weightage: Number,
    actual: { type: Number, default: null },
    selfRating: rating,
    selfComment: String,
    hrRating: rating,
    hrComment: String,
  }],
  categories: [{
    title: String,
    weightage: Number,
    questions: [{
      text: String,
      selfRating: rating,
      selfComment: String,
      hrRating: rating,
      hrComment: String,
    }],
  }],

  employeeComment: String,
  hrFeedback: String,
  improvementSuggestions: String,

  selfScore: { type: Number, default: null },
  finalScore: { type: Number, default: null },

  submittedAt: Date,
  finalizedAt: Date,
  publishedAt: Date,
  evaluatedBy: { userId: mongoose.Schema.Types.ObjectId, name: String },
}, {
  timestamps: true,
  // A stale draft save must not overwrite a submit made from another tab
  optimisticConcurrency: true,
});

// One review per employee per month
monthlyReviewSchema.index({ employee: 1, period: 1 }, { unique: true });
monthlyReviewSchema.index({ organization: 1, period: -1, status: 1 });

export default mongoose.models.MonthlyReview || mongoose.model("MonthlyReview", monthlyReviewSchema);
