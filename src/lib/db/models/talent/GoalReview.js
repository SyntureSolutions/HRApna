import mongoose from "mongoose";

const goalReviewSchema = new mongoose.Schema(
  {
    goalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Goal",
      required: true,
    },
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // The Supervisor or HR who reviewed
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    supervisorComment: {
      type: String,
      trim: true,
    },
    employeeComment: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.GoalReview ||
  mongoose.model("GoalReview", goalReviewSchema);
