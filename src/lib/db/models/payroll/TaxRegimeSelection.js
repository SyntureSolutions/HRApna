import mongoose from "mongoose";

const taxRegimeSelectionSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    financialYear: {
      type: String, // e.g., "2023-2024"
      required: true,
      match: /^\d{4}-\d{4}$/,
    },
    regimeType: {
      type: String,
      enum: ["Old", "New"],
      default: "Old",
      required: true,
    },
    selectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Can be Employee themselves or HR
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure an employee can only select one regime per financial year
taxRegimeSelectionSchema.index(
  { employeeId: 1, financialYear: 1 },
  { unique: true }
);

export default mongoose.models.TaxRegimeSelection ||
  mongoose.model("TaxRegimeSelection", taxRegimeSelectionSchema);
