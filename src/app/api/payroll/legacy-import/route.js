import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Payslip from "@/lib/db/models/payroll/Payslip";
import Employee from "@/lib/db/models/payroll/Employee";
import { withHR } from "@/lib/auth/withAuth";

async function legacyImportHandler(req) {
  try {
    await dbConnect();
    const session = req.session;
    const orgId = req.orgId;
    const body = await req.json();

    const { payslips } = body; // Array of legacy payslips

    if (!payslips || !Array.isArray(payslips) || payslips.length === 0) {
      return NextResponse.json({ message: "No legacy payslip records provided." }, { status: 400 });
    }

    const created = [];
    const errors = [];
    let skipped = 0;

    // Fetch all employees in this org to map employeeCode to ObjectIds
    const employees = await Employee.find({ "jobDetails.organizationId": orgId }, "_id employeeId").lean();
    const empMap = {};
    employees.forEach(e => empMap[e.employeeId] = e._id);

    for (const record of payslips) {
      try {
        if (!record.employeeId || !record.month || !record.year) {
          errors.push({ employeeId: record.employeeId || "unknown", reason: "Missing employeeId, month, or year" });
          continue;
        }

        const employeeObjectId = empMap[record.employeeId];
        if (!employeeObjectId) {
          errors.push({ employeeId: record.employeeId, reason: "Employee not found in organization" });
          continue;
        }

        // Check if payslip already exists
        const existing = await Payslip.findOne({
          employee: employeeObjectId,
          month: parseInt(record.month),
          year: parseInt(record.year)
        });

        if (existing) {
          skipped++;
          continue;
        }

        // Insert Legacy Payslip
        const newPayslip = await Payslip.create({
          employee: employeeObjectId,
          month: parseInt(record.month),
          year: parseInt(record.year),
          status: "Approved", // Legacy is assumed finalized
          
          workingDays: record.workingDays || 30,
          presentDays: record.presentDays || 30,
          lopDays: record.lopDays || 0,

          basicSalary: record.basicSalary || 0,
          grossSalary: record.grossSalary || 0,
          netSalary: record.netSalary || 0,

          earnings: record.earnings || [],
          deductions: record.deductions || [],

          isPFApplicable: record.isPFApplicable !== undefined ? record.isPFApplicable : true,
          isPTApplicable: record.isPTApplicable !== undefined ? record.isPTApplicable : true,
          isESICApplicable: record.isESICApplicable !== undefined ? record.isESICApplicable : false,

          processedBy: session.id,
          processedDate: new Date(),
        });

        created.push(newPayslip);
      } catch (err) {
        errors.push({ employeeId: record.employeeId, reason: err.message });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Legacy import complete. ${created.length} created, ${skipped} skipped.`,
      created: created.length,
      skipped,
      errors
    });

  } catch (err) {
    console.error("[POST /api/payroll/legacy-import]", err);
    return NextResponse.json({ success: false, message: "Server error: " + err.message }, { status: 500 });
  }
}

export const POST = withHR(legacyImportHandler);
