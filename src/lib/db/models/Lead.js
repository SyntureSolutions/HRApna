import mongoose from "mongoose";

// Demo / contact requests captured from the public landing page
const leadSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, index: true },
    phone: { type: String, required: true, trim: true },
    employeeCount: { type: String, required: true },
    city: { type: String, required: true, trim: true },
    source: { type: String, default: "landing" },
    status: {
      type: String,
      enum: ["new", "contacted", "qualified", "closed"],
      default: "new",
      index: true,
    },
    notified: { type: Boolean, default: false },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
  },
  { timestamps: true }
);

// Prevent overwrite on hot reload; keep separate from sales CRM `leads` collection
export default mongoose.models.DemoLead || mongoose.model("DemoLead", leadSchema, "demo_leads");
