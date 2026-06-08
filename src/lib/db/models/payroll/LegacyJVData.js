import mongoose from "mongoose";

const legacyJVDataSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    month: {
      type: Number,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    employeeCode: {
      type: String,
      required: true,
    },
    employeeName: {
      type: String,
    },
    // Raw JSON blob containing all 144+ fields mapped exactly from the Excel file headers
    rawData: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for unique records per employee per month to allow safe re-uploads
legacyJVDataSchema.index({ organizationId: 1, month: 1, year: 1, employeeCode: 1 }, { unique: true });

delete mongoose.models.LegacyJVData;
export default mongoose.models.LegacyJVData || mongoose.model("LegacyJVData", legacyJVDataSchema);
