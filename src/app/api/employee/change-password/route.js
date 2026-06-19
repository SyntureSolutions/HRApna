
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key_change_me";

export async function PUT(request) {
  try {
    await dbConnect();

    // 1. Get Token (login sets 'authToken')
    const token = request.cookies.get("authToken")?.value;
    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized. Please login again." },
        { status: 401 }
      );
    }

    // 2. Verify Token
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return NextResponse.json(
        { error: "Invalid session. Please login again." },
        { status: 401 }
      );
    }

    const userId = decoded.id;
    const { currentPassword, newPassword, confirmPassword } = await request.json();

    // 3. Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { error: "Please provide all required fields." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
        return NextResponse.json(
          { error: "New password and confirm password do not match." },
          { status: 400 }
        );
    }

    if (newPassword.length < 6) {
        return NextResponse.json(
            { error: "New password must be at least 6 characters long." },
            { status: 400 }
        );
    }

    // 4. Find User/Employee & Verify Current Password
    const bcrypt = require('bcryptjs');
    const User = require('@/lib/db/models/User').default;
    
    let accountType = 'user';
    let account = await User.findById(userId).select("+password");

    if (!account) {
      accountType = 'employee';
      account = await Employee.findById(userId).select("+password");
    }

    if (!account) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    let isMatch = false;
    if (accountType === 'employee' && typeof account.comparePassword === 'function') {
      isMatch = await account.comparePassword(currentPassword);
    } else {
      isMatch = await bcrypt.compare(currentPassword, account.password);
    }

    if (!isMatch) {
      return NextResponse.json(
        { error: "Incorrect current password." },
        { status: 400 }
      );
    }

    // 5. Update Password
    if (accountType === 'employee') {
      account.password = newPassword; // Pre-save hook will hash it
    } else {
      account.password = await bcrypt.hash(newPassword, 10);
    }
    
    await account.save();

    return NextResponse.json({
      success: true,
      message: "Password updated successfully.",
    });

  } catch (error) {
    console.error("Password update error:", error);
    return NextResponse.json(
      { error: "An error occurred while updating the password." },
      { status: 500 }
    );
  }
}
