import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import { withAuth } from "@/lib/auth/withAuth";
import crypto from "crypto";
import bcrypt from "bcryptjs";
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
      departmentId, department, designation, dateOfJoining, 
      shiftId, identityType, identityValue 
    } = body;

    const organizationId = req.orgId || session.organizationId || session.organization;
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

    // Auto-generate Employee ID safely (prevent duplicates if employees were deleted)
    const empPrefix = "EMP";
    const lastEmp = await Employee.findOne({ "jobDetails.organizationId": organizationId })
      .sort({ createdAt: -1 })
      .select("employeeId");
    
    let nextNumber = 1;
    if (lastEmp && lastEmp.employeeId && lastEmp.employeeId.startsWith(empPrefix)) {
      const lastNumber = parseInt(lastEmp.employeeId.replace(empPrefix, ""), 10);
      if (!isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    }
    const employeeId = `${empPrefix}${String(nextNumber).padStart(4, "0")}`;

    // Hash the employeeId so both Employee and User records store a secure, matching bcrypt hash
    const hashedPassword = await bcrypt.hash(employeeId, 10);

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
        department: department || "Unassigned", // Use provided department string or default
        designation: designation || "",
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
      isCompliant: false,
      password: hashedPassword
    });

    // 2. Generate activation token
    const activationToken = crypto.randomBytes(32).toString("hex");

    // 3. Create User Account with properly hashed password and active status
    const newUser = await User.create({
      name: `${firstName} ${lastName}`,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "employee",
      organizationId,
      status: "active",
      isActive: true,
      verificationStatus: "Verified",
      activationToken,
      activationTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      createdBy: session.id,
      employeeId: employeeId
    });

    // 4. Send Activation Email (or Welcome Email with Credentials)
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
    const activationUrl = `${appUrl}/activate?token=${activationToken}&type=employee`;

    try {
      await sendActivationEmail({
        to: email.toLowerCase(),
        name: firstName,
        companyName: "HRMS Platform", // Can be fetched from org if needed
        activationUrl,
        tempPassword: employeeId // Explicitly send the EMP Code so they know their password
      });
    } catch (emailErr) {
      console.error("[ONBOARD] Failed to send activation email:", emailErr.message);
    }

    return NextResponse.json({ 
      message: "Employee successfully onboarded",
      employeeId: newEmployee._id,
      empCode: employeeId
    }, { status: 201 });

  } catch (error) {
    console.error("Onboard employee error:", error);
    return NextResponse.json({ message: "Server error during onboarding" }, { status: 500 });
  }
}

export const POST = withAuth(onboardEmployee, ["hr", "org_admin"]);
