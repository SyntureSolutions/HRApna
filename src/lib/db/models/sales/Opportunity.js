import mongoose from "mongoose";

const opportunitySchema = new mongoose.Schema(
  {
    opportunityId: {
      type: String, // Auto-generated e.g., OPP-2026-001
      required: true,
      unique: true,
    },
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
    },
    dealName: {
      type: String,
      required: true,
    },
    dealValue: {
      type: Number,
      required: true,
    },
    probability: {
      type: Number,
      min: 0,
      max: 100,
      default: 20,
    },
    stage: {
      type: String,
      enum: [
        "Prospecting",
        "Qualification",
        "Proposal",
        "Negotiation",
        "Closed Won",
        "Closed Lost",
      ],
      default: "Prospecting",
    },
    expectedCloseDate: {
      type: Date,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalesUser",
      required: true,
    },
  },
  { timestamps: true }
);

if (mongoose.models.Opportunity) {
  delete mongoose.models.Opportunity;
}

export default mongoose.models.Opportunity || mongoose.model("Opportunity", opportunitySchema);
