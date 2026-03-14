import mongoose from "mongoose";

const journalVoucherEntrySchema = new mongoose.Schema(
  {
    jvId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JournalVoucher",
      required: true,
    },
    accountName: {
      type: String,
      required: true,
      trim: true,
    },
    debitAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    creditAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.JournalVoucherEntry ||
  mongoose.model("JournalVoucherEntry", journalVoucherEntrySchema);
