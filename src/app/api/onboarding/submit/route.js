/**
 * POST /api/onboarding/submit
 *
 * PUBLIC — authenticated by onboarding token in the request body (NOT cookie).
 * Candidate submits KYC data and document uploads.
 * Sets employee status to PRE_ONBOARDING + onboardingStage = kyc_submitted.
 */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();

    const {
      token,
      password,
      panNumber,
      aadharNumber,
      permanentAddress,
      bankDetails,
      emergencyContact,
      documents, // { photograph, panCard, aadharCard, educationCertificates }
    } = body;

    if (!token) {
      return NextResponse.json({ message: "Onboarding token is required." }, { status: 400 });
    }

    if (!password || password.length < 6) {
      return NextResponse.json({ message: "Password must be at least 6 characters." }, { status: 400 });
    }

    // Find User by token
    const user = await User.findOne({
      activationToken: token,
      activationTokenExpiry: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Invalid or expired onboarding link. Please contact HR." },
        { status: 400 }
      );
    }

    // Find corresponding employee
    const employee = await Employee.findOne({ "personalDetails.email": user.email });
    
    if (!employee) {
      return NextResponse.json({ message: "Employee record not found." }, { status: 404 });
    }

    if (employee.status === "Active" || employee.onboardingStage === "completed") {
      return NextResponse.json(
        { message: "Onboarding is already complete for this account." },
        { status: 400 }
      );
    }

    // Validate minimum required fields
    if (!panNumber || !aadharNumber || !permanentAddress || !bankDetails) {
      return NextResponse.json(
        { message: "Please fill in all required fields: PAN, Aadhaar, address, and bank details." },
        { status: 400 }
      );
    }

    // Update onboarding data
    employee.onboardingData = {
      submittedAt: new Date(),
      verifiedAt: null,
      verifiedBy: null,
      panNumber: panNumber.trim().toUpperCase(),
      aadharNumber: aadharNumber.replace(/\s/g, ""),
      permanentAddress,
      bankDetails,
      emergencyContact,
      documents: documents || {},
    };

    // Update employee fields
    employee.onboardingStage = "kyc_submitted";
    employee.status = "PRE_ONBOARDING"; // Still pending HR verification
    
    // Write actual bank details to core employee model, overriding the "PENDING" placeholders
    if (bankDetails) {
      employee.salaryDetails = employee.salaryDetails || {};
      employee.salaryDetails.bankAccount = {
        accountNumber: bankDetails.accountNumber || "",
        bankName: bankDetails.bankName || "",
        ifscCode: bankDetails.ifscCode || "",
        branch: bankDetails.branch || "",
      };
    }

    // Hash password before saving to User and Employee
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    employee.password = hashedPassword;
    await employee.save();

    // Update user password and clear token
    user.password = hashedPassword;
    user.activationToken = null;
    user.activationTokenExpiry = null;
    await user.save();

    return NextResponse.json({
      message: "Onboarding data submitted successfully. HR will verify and activate your account shortly.",
      employeeId: employee.employeeId,
    });
  } catch (err) {
    console.error("[POST /api/onboarding/submit]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

/**
 * GET /api/onboarding/submit?token=...
 * Returns basic info for the candidate onboarding form pre-fill (name, company, etc.)
 */
export async function GET(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json({ message: "Token is required." }, { status: 400 });
    }

    const user = await User.findOne({
      activationToken: token,
      activationTokenExpiry: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Invalid or expired onboarding link. Please contact HR." },
        { status: 400 }
      );
    }

    const employee = await Employee.findOne({ "personalDetails.email": user.email })
      .select("personalDetails.firstName personalDetails.lastName personalDetails.email jobDetails.department jobDetails.designation jobDetails.organizationId status onboardingStage")
      .populate("jobDetails.organizationId", "companyName logo")
      .lean();

    if (!employee) {
      return NextResponse.json(
        { message: "Employee record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      name: `${employee.personalDetails.firstName} ${employee.personalDetails.lastName}`,
      email: employee.personalDetails.email,
      department: employee.jobDetails.department,
      designation: employee.jobDetails.designation,
      companyName: employee.jobDetails.organizationId?.companyName || "Your Company",
      companyLogo: employee.jobDetails.organizationId?.logo?.url || null,
      status: employee.status,
      onboardingStage: employee.onboardingStage,
    });
  } catch (err) {
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}
