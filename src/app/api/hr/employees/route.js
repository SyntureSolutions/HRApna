/**
 * POST /api/hr/employees
 * GET  /api/hr/employees
 *
 * HR / Admin only — strictly org-scoped.
 *
 * POST: Create a single PRE_ONBOARDING employee record.
 * GET:  List all employees in the HR's organization, filterable by status.
 */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import { withHR } from "@/lib/auth/withAuth";
import { sendOnboardingEmail } from "@/lib/email/sendActivationEmail";
import crypto from "crypto";

async function generateEmployeeId(organizationId) {
  const count = await Employee.countDocuments({ "jobDetails.organizationId": organizationId });
  const paddedCount = String(count + 1).padStart(4, "0");
  const year = new Date().getFullYear().toString().slice(-2);
  return `EMP${year}${paddedCount}`;
}

// ─── POST: Create single employee (PRE_ONBOARDING) ───────────────────────────
async function createEmployee(req) {
  try {
    await dbConnect();
    const session = req.session;
    const orgId = req.orgId;
    const body = await req.json();

    const { firstName, lastName, email, phone, department, designation, dateOfJoining, employeeType, workLocation, workState } = body;

    if (!firstName || !lastName || !email || !phone || !department || !designation || !dateOfJoining) {
      return NextResponse.json(
        { message: "Required: firstName, lastName, email, phone, department, designation, dateOfJoining" },
        { status: 400 }
      );
    }

    const emailLower = email.toLowerCase().trim();

    // Check duplicate
    const existing = await Employee.findOne({ "personalDetails.email": emailLower });
    if (existing) {
      return NextResponse.json(
        { message: "An employee with this email already exists." },
        { status: 409 }
      );
    }

    const onboardingToken = crypto.randomBytes(32).toString("hex");
    const onboardingTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const employeeId = await generateEmployeeId(orgId);

    const employee = await Employee.create({
      employeeId,
      role: "employee",
      personalDetails: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: emailLower,
        phone: phone.trim(),
        dateOfJoining: new Date(dateOfJoining),
      },
      jobDetails: {
        department: department.trim(),
        designation: designation.trim(),
        employeeType: employeeType || "Full-Time",
        organizationId: orgId,
        workLocation: workLocation || null,
        workState: workState || "Maharashtra",
      },
      payslipStructure: {
        basicSalary: 0,
        earnings: [],
        deductions: [],
      },
      workingHr: 9,
      status: "PRE_ONBOARDING",
      onboardingStage: "kyc_pending",
      onboardingToken,
      onboardingTokenExpiry,
      createdBy: session.id,
      updatedBy: session.id,
    });

    // Send onboarding email
    const onboardingUrl = `${process.env.NEXT_PUBLIC_APP_URL}/onboarding?token=${onboardingToken}`;
    sendOnboardingEmail({
      to: emailLower,
      name: `${firstName} ${lastName}`,
      companyName: "Our Company",
      onboardingUrl,
    }).catch((err) => console.error("[createEmployee] Email error:", err.message));

    return NextResponse.json(
      {
        message: "Employee pre-onboarding record created. Invitation email sent.",
        employee: {
          _id: employee._id,
          employeeId: employee.employeeId,
          name: `${firstName} ${lastName}`,
          email: emailLower,
          status: employee.status,
          onboardingToken,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/hr/employees]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

// ─── GET: List all employees (org-scoped) ────────────────────────────────────
async function listEmployees(req) {
  try {
    await dbConnect();
    const orgId = req.orgId;
    const { searchParams } = new URL(req.url);

    const status = searchParams.get("status");
    const department = searchParams.get("department");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "50", 10);
    const skip = (page - 1) * limit;

    const filter = { "jobDetails.organizationId": orgId };

    if (status) filter.status = status;
    if (department) filter["jobDetails.department"] = { $regex: department, $options: "i" };
    if (search) {
      filter.$or = [
        { "personalDetails.firstName": { $regex: search, $options: "i" } },
        { "personalDetails.lastName": { $regex: search, $options: "i" } },
        { "personalDetails.email": { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
      ];
    }

    const [employees, total] = await Promise.all([
      Employee.find(filter)
        .select("employeeId personalDetails.firstName personalDetails.lastName personalDetails.email personalDetails.phone jobDetails.department jobDetails.designation status onboardingStage createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Employee.countDocuments(filter),
    ]);

    return NextResponse.json({
      employees,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("[GET /api/hr/employees]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

export const POST = withHR(createEmployee);
export const GET = withHR(listEmployees);
