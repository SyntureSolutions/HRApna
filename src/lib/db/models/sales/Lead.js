import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    leadId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
    },
    phone: {
      type: String,
    },
    company: {
      type: String,
    },
    source: {
      type: String,
      enum: ["Website", "Referral", "Cold Call", "Social Media", "Other"],
      default: "Other",
    },
    assignedSalesUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalesUser",
    },
    leadScore: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["New", "Contacted", "Qualified", "Opportunity", "Lost"],
      default: "New",
    },
    notes: {
      type: String,
    },
  },
  { timestamps: true }
);

if (mongoose.models.Lead) {
  delete mongoose.models.Lead;
}

export default mongoose.models.Lead || mongoose.model("Lead", leadSchema);
