import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    activityType: {
      type: String,
      enum: ["Call", "Meeting", "Email", "Note"],
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    durationMinutes: {
      type: Number,
      default: 15,
    },
    relatedTo: {
      model: {
        type: String,
        enum: ["Lead", "Opportunity", "Account"],
        required: true,
      },
      id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: "relatedTo.model",
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalesUser",
      required: true,
    },
  },
  { timestamps: true }
);

if (mongoose.models.Activity) {
  delete mongoose.models.Activity;
}

export default mongoose.models.Activity || mongoose.model("Activity", activitySchema);
