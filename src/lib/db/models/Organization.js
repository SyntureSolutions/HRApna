import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    plan: {
      type: String,
      enum: ["trial", "basic", "professional", "enterprise"],
      default: "trial",
    },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, default: null },
    maxEmployees: { type: Number, default: 50 },
    isActive: { type: Boolean, default: true },
    billingEmail: String,
    amount: { type: Number, default: 0 },
  },
  { _id: false }
);

const setupStatusSchema = new mongoose.Schema(
  {
    companyProfile: { type: Boolean, default: false },
    departments: { type: Boolean, default: false },
    designations: { type: Boolean, default: false },
    shifts: { type: Boolean, default: false },
    leavePolicies: { type: Boolean, default: false },
    payrollConfig: { type: Boolean, default: false },
    holidayCalendar: { type: Boolean, default: false },
  },
  { _id: false }
);

const organizationSchema = new mongoose.Schema(
  {
    // Basic registration info
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    gst: {
      type: String,
      trim: true,
      default: null,
    },
    pan: {
      type: String,
      trim: true,
      default: null,
    },
    cin: {
      type: String,
      trim: true,
      default: null,
    },

    // Contact
    contactPerson: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    website: String,

    // Address
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: { type: String, default: "India" },
    },

    // Industry & size
    industry: String,
    companySize: {
      type: String,
      enum: ["1-10", "11-50", "51-200", "201-500", "500+"],
      default: "11-50",
    },
    memberCount: {
      type: Number,
      default: 0,
    },

    // Logo
    logo: {
      url: String,
      cloudinaryId: String,
    },

    // Lifecycle status
    status: {
      type: String,
      enum: ["PENDING_APPROVAL", "ACTIVE", "INACTIVE", "SUSPENDED", "REJECTED"],
      default: "PENDING_APPROVAL",
    },

    // Super Admin review
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: null },

    // Org Admin account linked
    adminUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Subscription
    subscription: {
      type: subscriptionSchema,
      default: () => ({}),
    },

    // Onboarding wizard completion tracking
    setupStatus: {
      type: setupStatusSchema,
      default: () => ({}),
    },

    // Whether the setup wizard has been fully completed
    isSetupComplete: {
      type: Boolean,
      default: false,
    },

    // Financial year settings
    financialYearStart: {
      type: String, // "April" or "January"
      default: "April",
    },
    workingDaysPerMonth: {
      type: Number,
      default: 26,
    },
    weeklyOffDays: {
      type: [String],
      default: ["Sunday"],
    },

    // Payroll settings
    payrollCutoffDay: {
      type: Number,
      default: 25, // Payroll locks on 25th of each month
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
organizationSchema.index({ status: 1 });
// Note: email index already created by unique: true on the field

if (mongoose.models.Organization) {
  delete mongoose.models.Organization;
}

export default mongoose.models.Organization ||
  mongoose.model("Organization", organizationSchema);
