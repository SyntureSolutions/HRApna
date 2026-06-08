/**
 * POST /api/hr/bulk-upload-employees
 *
 * HR / Admin only.
 * Accepts a JSON array of employee records (parsed from CSV/Excel on the frontend)
 * and creates PRE_ONBOARDING employee records for each one.
 * Sends onboarding invitation emails to each candidate.
 *
 * Expected body:
 * {
 *   employees: [
 *     {
 *       firstName: string,
 *       lastName: string,
 *       email: string,
 *       phone: string,
 *       department: string,
 *       designation: string,
 *       dateOfJoining: string (ISO date),
 *       employeeType?: string,
 *       workLocation?: string,
 *     },
 *     ...
 *   ]
 * }
 *
 * Returns:
 * {
 *   created: number,
 *   skipped: number,
 *   errors: [{ email, reason }],
 *   employees: [created employee objects]
 * }
 */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import { withHR } from "@/lib/auth/withAuth";
import { sendOnboardingEmail } from "@/lib/email/sendActivationEmail";
import crypto from "crypto";

async function generateEmployeeId(organizationId) {
  // Generate a unique employee ID: EMP-{ORGSHORT}-{TIMESTAMP}
  const count = await Employee.countDocuments({ "jobDetails.organizationId": organizationId });
  const paddedCount = String(count + 1).padStart(4, "0");
  const year = new Date().getFullYear().toString().slice(-2);
  return `EMP${year}${paddedCount}`;
}

async function bulkUploadHandler(req) {
  try {
    await dbConnect();

    const session = req.session;
    const orgId = req.orgId;
    const body = await req.json();
    const { employees } = body;

    if (!employees || !Array.isArray(employees) || employees.length === 0) {
      return NextResponse.json(
        { message: "No employee records provided." },
        { status: 400 }
      );
    }

    if (employees.length > 200) {
      return NextResponse.json(
        { message: "Bulk upload is limited to 200 employees at a time." },
        { status: 400 }
      );
    }

    const created = [];
    const errors = [];
    let skipped = 0;

    for (const emp of employees) {
      try {
        // Validate required fields
        if (!emp.firstName || !emp.lastName || !emp.email || !emp.phone || !emp.department || !emp.designation || !emp.dateOfJoining) {
          errors.push({
            email: emp.email || "unknown",
            reason: "Missing required fields: firstName, lastName, email, phone, department, designation, dateOfJoining",
          });
          continue;
        }

        const emailLower = emp.email.toLowerCase().trim();

        // Check for duplicate email
        const existing = await Employee.findOne({ "personalDetails.email": emailLower });
        if (existing) {
          skipped++;
          errors.push({ email: emailLower, reason: "Employee with this email already exists." });
          continue;
        }

        // Generate onboarding token (7 days expiry)
        const onboardingToken = crypto.randomBytes(32).toString("hex");
        const onboardingTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        // Generate employee ID
        const employeeId = await generateEmployeeId(orgId);

        // Create minimal PRE_ONBOARDING record
        const newEmployee = await Employee.create({
          employeeId,
          role: "employee",
          personalDetails: {
            firstName: emp.firstName.trim(),
            lastName: emp.lastName.trim(),
            email: emailLower,
            phone: emp.phone.trim(),
            dateOfJoining: new Date(emp.dateOfJoining),
          },
          jobDetails: {
            department: emp.department.trim(),
            designation: emp.designation.trim(),
            employeeType: emp.employeeType || "Full-Time",
            organizationId: orgId,
            workLocation: emp.workLocation || null,
            workState: emp.workState || "Maharashtra",
          },
          // Minimal salary structure to satisfy required field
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

        created.push(newEmployee);

        // Send onboarding email (non-blocking, fire and forget)
        const onboardingUrl = `${process.env.NEXT_PUBLIC_APP_URL}/onboarding?token=${onboardingToken}`;
        sendOnboardingEmail({
          to: emailLower,
          name: `${emp.firstName} ${emp.lastName}`,
          companyName: emp.companyName || "Our Company",
          onboardingUrl,
        }).catch((emailErr) => {
          console.error(`[bulk-upload] Failed to send onboarding email to ${emailLower}:`, emailErr.message);
        });
      } catch (empErr) {
        errors.push({
          email: emp.email || "unknown",
          reason: empErr.message,
        });
      }
    }

    return NextResponse.json({
      message: `Bulk upload complete. ${created.length} created, ${skipped} skipped.`,
      created: created.length,
      skipped,
      errors,
      employees: created.map((e) => ({
        _id: e._id,
        employeeId: e.employeeId,
        name: `${e.personalDetails.firstName} ${e.personalDetails.lastName}`,
        email: e.personalDetails.email,
        status: e.status,
      })),
    });
  } catch (err) {
    console.error("[POST /api/hr/bulk-upload-employees]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

export const POST = withHR(bulkUploadHandler);
