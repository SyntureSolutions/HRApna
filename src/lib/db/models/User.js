import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["super_admin", "org_admin", "admin", "hr", "manager", "supervisor", "employee"],
      default: "employee",
    },
    //sample
    department: String,
    position: String,
    designation: String,
    phone: String,
    organization: String,
    employeeId: {
      type: String,
      unique: true,
      sparse: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    verificationStatus: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Verified", // Default verified for normal users, org admins will be set to Pending during signup
    },
    sessionToken: {
      type: String,
    },
    status: {
      type: String,
      enum: ["pending_activation", "active", "suspended"],
      default: "active"
    },
    activationToken: {
      type: String,
      sparse: true
    },
    activationTokenExpiry: {
      type: Date
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization'
    }
  },
  {
    timestamps: true,
  }
);
delete mongoose.models.User;
// Check if the model already exists before creating it
export default mongoose.models.User || mongoose.model("User", userSchema);
