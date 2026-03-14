import mongoose from "mongoose";

const journalVoucherSchema = new mongoose.Schema(
  {
    jvNumber: {
      type: String,
      required: true,
      unique: true,
    },
    payrollCycleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PayrollRun",
      required: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["Draft", "Posted", "Exported", "Cancelled"],
      default: "Draft",
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.JournalVoucher ||
  mongoose.model("JournalVoucher", journalVoucherSchema);
