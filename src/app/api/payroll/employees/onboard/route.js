import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import { withAuth } from "@/lib/auth/withAuth";
import crypto from "crypto";
import { sendActivationEmail } from "@/lib/email/sendActivationEmail";

async function onboardEmployee(req) {
  try {
    await dbConnect();
    const session = req.session;

    if (!["hr", "org_admin"].includes(session.role)) {
      return NextResponse.json({ message: "Unauthorized. HR access required." }, { status: 403 });
    }

    const body = await req.json();
    const { 
      firstName, lastName, email, phone, 
      departmentId, designation, dateOfJoining, 
      shiftId, identityType, identityValue 
    } = body;

    const organizationId = session.organizationId;
    if (!organizationId) {
      return NextResponse.json({ message: "No organization linked" }, { status: 400 });
    }

    // Check if email already exists in User or Employee
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json({ message: "Email already registered to a user account" }, { status: 400 });
    }
    const existingEmp = await Employee.findOne({ "personalDetails.email": email.toLowerCase() });
    if (existingEmp) {
      return NextResponse.json({ message: "Email already exists in employee records" }, { status: 400 });
    }

    // Auto-generate Employee ID
    const count = await Employee.countDocuments({ "jobDetails.organizationId": organizationId });
    const empPrefix = "EMP";
    const employeeId = `${empPrefix}${String(count + 1).padStart(4, "0")}`;

    // 1. Create Employee Record
    const newEmployee = await Employee.create({
      employeeId,
      personalDetails: {
        firstName,
        lastName,
        email: email.toLowerCase(),
        phone,
        dateOfJoining
      },
      jobDetails: {
        organizationId,
        departmentId: departmentId || null,
        department: "Unassigned", // Default fallback for required string field
        designation,
        defaultShift: shiftId || null
      },
      salaryDetails: {
        aadharNumber: identityType === 'aadhar' ? identityValue : "",
        panNumber: identityType === 'pan' ? identityValue : ""
      },
      workingHr: 9,
      payslipStructure: {
        salaryType: "monthly",
        basicSalary: 0,
        grossSalary: 0
      },
      status: "Active",
      isCompliant: false
    });

    // 2. Generate activation token
    const activationToken = crypto.randomBytes(32).toString("hex");

    // 3. Create User Account
    const newUser = await User.create({
      name: `${firstName} ${lastName}`,
      email: email.toLowerCase(),
      password: crypto.randomBytes(16).toString("hex"),
      role: "employee",
      organizationId,
      status: "pending_activation",
      activationToken,
      activationTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      createdBy: session.id,
      employeeId: employeeId
    });

    // 4. Send Activation Email
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
    const activationUrl = `${appUrl}/activate?token=${activationToken}&type=employee`;

    // FOR LOCAL TESTING: Print the link so the user can click it without checking email
    console.log("\n===========================================================");
    console.log(`[TESTING] Activation Link for Employee (${email}):`);
    console.log(activationUrl);
    console.log("===========================================================\n");

    try {
      await sendActivationEmail({
        to: email,
        name: firstName,
        activationUrl,
        companyName: "WorkAxis HRMS"
      });
    } catch (emailError) {
      console.error("Failed to send activation email:", emailError);
    }

    return NextResponse.json({ 
      success: true, 
      message: "Employee onboarded and activation email sent!",
      employee: newEmployee
    });

  } catch (error) {
    console.error("Onboard employee error:", error);
    return NextResponse.json({ message: "Server error during onboarding" }, { status: 500 });
  }
}

export const POST = withAuth(onboardEmployee, ["hr", "org_admin"]);
