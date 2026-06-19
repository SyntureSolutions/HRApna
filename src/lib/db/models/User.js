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
    sessionToken: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);
delete mongoose.models.User;
// Check if the model already exists before creating it
export default mongoose.models.User || mongoose.model("User", userSchema);
