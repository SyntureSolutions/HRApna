import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import { withAuth } from "@/lib/auth/withAuth";
import { logActivity } from "@/lib/logger";
import { sendOnboardingConfirmationEmail } from "@/utils/notifications";
import mongoose from "mongoose";

/**
 * POST /api/hr/onboarding/review
 * HR endpoint to verify & approve, reject, or request correction on a self-registered candidate.
 * Upon approval:
 * - Assigns official Employee ID (EMP0001...)
 * - Sets salary breakdown (CTC, Basic, HRA, Allowances, PF, Net) based on offer letter
 * - Activates Employee & User account
 * - Sends Onboarding Confirmation email with full compensation breakdown & login details
 */
async function reviewOnboardingRequest(req) {
  try {
    await dbConnect();

    const body = await req.json();
    const { employeeId, action, customEmployeeId, remark, shiftId, salaryBreakdown = {} } = body;

    if (!employeeId || !action) {
      return NextResponse.json(
        { success: false, message: "Employee ID and action are required" },
        { status: 400 }
      );
    }

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return NextResponse.json(
        { success: false, message: "Employee record not found" },
        { status: 404 }
      );
    }

    const cleanEmail = employee.personalDetails?.email?.toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (action === "approve") {
      // 1. Generate or use custom official Employee ID
      let officialId = customEmployeeId?.trim();
      if (!officialId) {
        const empPrefix = "EMP";
        const orgId = employee.jobDetails?.organizationId;
        const lastEmp = await Employee.findOne({
          employeeId: new RegExp(`^${empPrefix}\\d+$`),
          ...(orgId ? { "jobDetails.organizationId": orgId } : {})
        })
          .sort({ createdAt: -1 })
          .select("employeeId");

        let nextNum = 1;
        if (lastEmp?.employeeId) {
          const match = lastEmp.employeeId.match(/\d+$/);
          if (match) {
            nextNum = parseInt(match[0], 10) + 1;
          }
        }
        officialId = `${empPrefix}${String(nextNum).padStart(4, "0")}`;
      }

      // Check if official ID already taken by someone else
      const existingWithId = await Employee.findOne({ employeeId: officialId, _id: { $ne: employee._id } });
      if (existingWithId) {
        return NextResponse.json(
          { success: false, message: `Employee ID ${officialId} is already in use. Please specify another.` },
          { status: 409 }
        );
      }

      // 2. Prepare Salary Breakdown structure
      const ctcVal = Number(salaryBreakdown.ctc) || 0;
      const grossVal = Number(salaryBreakdown.grossSalary) || (ctcVal ? Math.round(ctcVal / 12) : 0);
      const basicVal = Number(salaryBreakdown.basicSalary) || Math.round(grossVal * 0.5);
      const hraVal = Number(salaryBreakdown.hra) || Math.round(basicVal * 0.4);
      const specialVal = Number(salaryBreakdown.specialAllowance) || Math.max(0, grossVal - (basicVal + hraVal));
      const pfVal = Number(salaryBreakdown.pf) || 0;
      const ptVal = Number(salaryBreakdown.pt) || 200;
      const deductionsVal = Number(salaryBreakdown.totalDeductions) || (pfVal + ptVal);
      const netVal = Number(salaryBreakdown.netSalary) || Math.max(0, grossVal - deductionsVal);

      const payslipStructure = {
        salaryType: "monthly",
        basicSalary: basicVal,
        earnings: [
          { name: "HRA", value: hraVal, type: "fixed" },
          { name: "Special Allowance", value: specialVal, type: "fixed" }
        ],
        deductions: [
          ...(pfVal > 0 ? [{ name: "Provident Fund", value: pfVal, type: "fixed" }] : []),
          ...(ptVal > 0 ? [{ name: "Professional Tax", value: ptVal, type: "fixed" }] : [])
        ],
        totalEarnings: grossVal,
        totalDeductions: deductionsVal,
        netSalary: netVal
      };

      // 3. Update Employee Profile
      employee.employeeId = officialId;
      employee.status = "Active";
      employee.onboardingStage = "completed";
      employee.isCompliant = true;
      employee.payslipStructure = payslipStructure;

      // Ensure employee and user password match exactly and are never double-hashed
      if (user && user.password) {
        employee.password = user.password;
      } else if (!employee.password) {
        const defaultHash = await bcrypt.hash(officialId, 10);
        employee.password = defaultHash;
      }
      
      employee.salaryDetails = employee.salaryDetails || {};
      if (ctcVal > 0) {
        employee.salaryDetails.ctc = ctcVal;
      }

      if (shiftId) {
        employee.jobDetails = employee.jobDetails || {};
        employee.jobDetails.defaultShift = shiftId;
      }
      await employee.save();

      // 4. Activate User Account
      if (user) {
        user.employeeId = officialId;
        user.status = "active";
        user.isActive = true;
        user.verificationStatus = "Verified";
        await user.save();
      }

      // 5. Lookup Organization Name for branding in email
      let orgName = "WorkAxis";
      try {
        if (employee.jobDetails?.organizationId) {
          const orgDoc = await mongoose.connection.db.collection("organizations").findOne({
            _id: new mongoose.Types.ObjectId(employee.jobDetails.organizationId.toString())
          });
          if (orgDoc) {
            orgName = orgDoc.name || orgDoc.companyName || orgDoc.orgName || "WorkAxis";
          }
        }
      } catch (e) {
        console.warn("Could not load organization name:", e);
      }

      // 6. Send Onboarding Confirmation & Salary Breakdown Email
      const emailSalaryData = {
        ctc: ctcVal,
        grossSalary: grossVal,
        basicSalary: basicVal,
        hra: hraVal,
        specialAllowance: specialVal,
        pf: pfVal,
        pt: ptVal,
        totalDeductions: deductionsVal,
        netSalary: netVal
      };

      const emailResult = await sendOnboardingConfirmationEmail({
        email: cleanEmail,
        name: `${employee.personalDetails?.firstName} ${employee.personalDetails?.lastName}`.trim(),
        officialId,
        designation: employee.jobDetails?.designation || "Employee",
        department: employee.jobDetails?.department || "General",
        dateOfJoining: employee.personalDetails?.dateOfJoining,
        orgName,
        salaryBreakdown: emailSalaryData
      });

      // 7. Log Activity
      await logActivity({
        action: "approved",
        entity: "Onboarding",
        entityId: officialId,
        description: `HR verified & onboarded ${employee.personalDetails?.firstName} ${employee.personalDetails?.lastName} (${officialId}) with CTC ₹${ctcVal}`,
        performedBy: {
          userId: req.session?.id,
          name: req.session?.name || "HR Admin"
        },
        req
      });

      return NextResponse.json({
        success: true,
        message: `Employee verified and activated successfully with Employee ID: ${officialId}`,
        officialId,
        emailSent: emailResult?.success ?? false
      });
    }

    if (action === "reject") {
      employee.status = "Inactive";
      employee.onboardingStage = "rejected";
      await employee.save();

      if (user) {
        user.status = "suspended";
        user.verificationStatus = "Rejected";
        await user.save();
      }

      await logActivity({
        action: "rejected",
        entity: "Onboarding",
        entityId: employee.employeeId,
        description: `HR rejected onboarding for ${employee.personalDetails?.firstName}: ${remark || "No reason given"}`,
        performedBy: {
          userId: req.session?.id,
          name: req.session?.name || "HR Admin"
        },
        req
      });

      return NextResponse.json({
        success: true,
        message: "Application rejected.",
      });
    }

    if (action === "request_correction") {
      employee.onboardingStage = "correction_requested";
      await employee.save();

      return NextResponse.json({
        success: true,
        message: "Correction requested from applicant.",
      });
    }

    return NextResponse.json({ success: false, message: "Invalid action" }, { status: 400 });

  } catch (error) {
    console.error("Error reviewing onboarding request:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to process review" },
      { status: 500 }
    );
  }
}

export const POST = withAuth(reviewOnboardingRequest, { roles: ["hr", "admin", "super_admin", "org_admin"] });
