import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const salesUserSchema = new mongoose.Schema(
  {
    salesUserId: {
      type: String,
      required: true,
      unique: true,
    },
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
      select: false,
    },
    role: {
      type: String,
      enum: ["Sales Executive", "Sales Manager", "Sales Head", "Sales Admin"],
      default: "Sales Executive",
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    teamId: {
      type: String, // String or ObjectId referencing a SalesTeam if needed later
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalesUser",
    },
    sessionToken: {
      type: String,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId, // Could be Admin User
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
salesUserSchema.pre("save", async function (next) {
  if (this.isModified("password") && this.password) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

// Compare password
salesUserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate JWT token
salesUserSchema.methods.getJwtToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role, isSales: true },
    process.env.JWT_SECRET || "fallback_secret_key_change_me",
    {
      expiresIn: process.env.JWT_EXPIRE || "30d",
    }
  );
};

if (mongoose.models.SalesUser) {
  delete mongoose.models.SalesUser;
}

export default mongoose.models.SalesUser || mongoose.model("SalesUser", salesUserSchema);
