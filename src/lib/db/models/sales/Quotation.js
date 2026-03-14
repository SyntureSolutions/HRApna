import mongoose from "mongoose";

const quotationSchema = new mongoose.Schema(
  {
    quoteId: {
      type: String, // e.g., QT-2026-001
      required: true,
      unique: true,
    },
    opportunityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Opportunity",
      required: true,
    },
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    quoteValue: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["Draft", "Sent", "Accepted", "Rejected"],
      default: "Draft",
    },
    version: {
      type: Number,
      default: 1,
    },
    items: [
      {
        description: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
        discount: { type: Number, default: 0 },
        total: { type: Number, required: true },
      },
    ],
    validUntil: {
      type: Date,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalesUser",
    },
  },
  { timestamps: true }
);

if (mongoose.models.Quotation) {
  delete mongoose.models.Quotation;
}

export default mongoose.models.Quotation || mongoose.model("Quotation", quotationSchema);
