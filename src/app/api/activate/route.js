import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import User from "@/lib/db/models/User";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    await dbConnect();
    const { token, password } = await req.json();

    if (!token || !password) {
      return NextResponse.json({ message: "Token and password are required" }, { status: 400 });
    }

    const user = await User.findOne({
      activationToken: token,
      activationTokenExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Invalid or expired activation token" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    user.isActivated = true;
    user.isActive = true;
    user.activationToken = null;
    user.activationTokenExpiry = null;

    // For org_admin, also mark setup complete if necessary, or let them do onboarding
    // The onboarding flow will check `isSetupComplete` on the organization.

    await user.save();

    // Sync the new password to the Employee record if they are an employee
    if (user.employeeId) {
      const Employee = (await import("@/lib/db/models/payroll/Employee")).default;
      await Employee.updateOne(
        { employeeId: user.employeeId },
        { $set: { password: hashedPassword, isActivated: true, status: 'Active' } }
      );
    }

    return NextResponse.json({ message: "Account activated successfully" });
  } catch (error) {
    console.error("Activation error:", error);
    return NextResponse.json({ message: "Server error during activation" }, { status: 500 });
  }
}
