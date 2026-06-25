/**
 * PATCH /api/hr/employees/[id]/verify
 *
 * HR / Admin only.
 * HR verifies the submitted onboarding KYC data for an employee.
 * On verification:
 *   1. Status → VERIFIED
 *   2. System activates the employee account (status → Active)
 *   3. Generates an activation link
 *   4. Sends welcome email with employee ID and login instructions
 */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import { withHR } from "@/lib/auth/withAuth";
import { sendWelcomeEmail } from "@/lib/email/sendActivationEmail";
import crypto from "crypto";
import { initializeEmployeeLeaves } from "@/lib/utils/leaveSync";

async function verifyEmployee(req, { params }) {
  try {
    await dbConnect();
    const session = req.session;
    const orgId = req.orgId;
    const { id } = await params;

    const body = await req.json().catch(() => ({}));
    const { action, rejectionNote } = body; // action: "verify" | "reject"

    // Find employee — strictly org-scoped
    const employee = await Employee.findOne({
      _id: id,
      "jobDetails.organizationId": orgId,
    });

    if (!employee) {
      return NextResponse.json({ message: "Employee not found." }, { status: 404 });
    }

    if (employee.onboardingStage !== "kyc_submitted") {
      return NextResponse.json(
        { message: `Cannot verify at this stage. Current stage: ${employee.onboardingStage}` },
        { status: 400 }
      );
    }

    if (action === "reject") {
      // Send the onboarding link again with a note
      const onboardingToken = crypto.randomBytes(32).toString("hex");
      const onboardingTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      employee.onboardingToken = onboardingToken;
      employee.onboardingTokenExpiry = onboardingTokenExpiry;
      employee.onboardingStage = "kyc_pending";
      employee.onboardingData.submittedAt = null;
      employee.updatedBy = session.id;

      await employee.save();

      return NextResponse.json({
        message: "KYC rejected. Employee notified to re-submit.",
        employeeId: employee.employeeId,
      });
    }

    // ── VERIFY ──────────────────────────────────────────────────────────────

    // 1. Mark KYC as verified
    employee.onboardingData.verifiedAt = new Date();
    employee.onboardingData.verifiedBy = session.id;

    // 2. Copy verified KYC data into the main fields
    if (employee.onboardingData.panNumber) {
      employee.salaryDetails = employee.salaryDetails || {};
      employee.salaryDetails.panNumber = employee.onboardingData.panNumber;
      employee.salaryDetails.aadharNumber = employee.onboardingData.aadharNumber;

      if (employee.onboardingData.bankDetails?.accountNumber) {
        employee.salaryDetails.bankAccount = {
          accountNumber: employee.onboardingData.bankDetails.accountNumber,
          bankName: employee.onboardingData.bankDetails.bankName,
          ifscCode: employee.onboardingData.bankDetails.ifscCode,
          branch: employee.onboardingData.bankDetails.branch,
        };
      }
    }

    if (employee.onboardingData.emergencyContact?.name) {
      employee.personalDetails.emergencyContact = employee.onboardingData.emergencyContact;
    }

    if (employee.onboardingData.permanentAddress?.city) {
      employee.personalDetails.permanentAddress = employee.onboardingData.permanentAddress;
    }

    // 3. Activate account
    employee.status = "Active";
    employee.onboardingStage = "completed";
    employee.updatedBy = session.id;

    // 4. Generate activation token for first login (optional — employees can use DOB)
    const activationToken = crypto.randomBytes(32).toString("hex");
    employee.activationToken = activationToken;
    employee.activationTokenExpiry = new Date(Date.now() + 72 * 60 * 60 * 1000);

    await employee.save();

    // Auto-provision default leave quotas
    try {
      await initializeEmployeeLeaves(employee._id);
    } catch (leaveErr) {
      console.error("[verifyEmployee] Leave initialization error:", leaveErr.message);
    }

    // 5. Send welcome email
    const loginUrl = `${process.env.NEXT_PUBLIC_APP_URL}/login`;
    sendWelcomeEmail({
      to: employee.personalDetails.email,
      name: `${employee.personalDetails.firstName} ${employee.personalDetails.lastName}`,
      employeeId: employee.employeeId,
      loginUrl,
      companyName: "Your Company",
    }).catch((err) => console.error("[verify] Welcome email error:", err.message));

    return NextResponse.json({
      message: `Employee ${employee.employeeId} verified and activated. Welcome email sent.`,
      employee: {
        _id: employee._id,
        employeeId: employee.employeeId,
        status: employee.status,
        onboardingStage: employee.onboardingStage,
      },
    });
  } catch (err) {
    console.error("[PATCH /api/hr/employees/[id]/verify]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

export const PATCH = withHR(verifyEmployee);
