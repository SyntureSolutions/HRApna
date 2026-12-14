import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Payslip from "@/lib/db/models/payroll/Payslip";

// Payroll runs save payslips as "Draft"; include them so reports reflect the latest run.
const REPORT_STATUSES = ["Draft", "Final", "Approved", "Disbursed", "Processed", "Generated"];

const findESICAmount = (payslip) => {
  const row = (payslip.deductions || []).find(d => {
    const t = (d.type || d.name || "").toLowerCase();
    if (t.includes("employer")) return false;
    return /\besic?\b/.test(t) || t.includes("state insurance");
  });
  return row?.amount || 0;
};

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const month = parseInt(searchParams.get("month"));
    const year = parseInt(searchParams.get("year"));
    const organizationId = searchParams.get("organizationId");

    if (!month || !year) {
      return NextResponse.json({ error: "Month and year are required" }, { status: 400 });
    }

    const query = { month, year, status: { $in: REPORT_STATUSES } };
    if (organizationId) query.organizationId = organizationId;

    const payslips = await Payslip.find(query)
      .populate("employee", "employeeId personalDetails.firstName personalDetails.lastName salaryDetails.esiNumber salaryDetails.ipNumber salaryDetails.esicNumber statutoryDetails.esicNumber")
      .lean();

    // Only employees from whom ESIC was actually deducted
    const ecrData = payslips
      .map(payslip => {
        const employeeContribution = findESICAmount(payslip) || payslip.esicDetails?.employeeContribution || 0;
        if (employeeContribution <= 0) return null;

        const emp = payslip.employee || {};
        const personal = emp.personalDetails || {};
        const name = `${personal.firstName || ""} ${personal.lastName || ""}`.trim() || emp.employeeId || "";
        const ipNumber =
          payslip.esicDetails?.ipNumber ||
          emp.salaryDetails?.esiNumber ||
          emp.salaryDetails?.ipNumber ||
          emp.salaryDetails?.esicNumber ||
          emp.statutoryDetails?.esicNumber ||
          "";

        const totalWages = payslip.esicDetails?.esicWages || payslip.grossSalary || 0;
        const employerContribution = payslip.esicDetails?.employerContribution || Math.ceil(totalWages * 0.0325);
        const noOfDays = payslip.presentDays ?? payslip.workingDays ?? 0;

        return {
          ipNumber,
          employeeCode: emp.employeeId || "",
          ipName: name,
          noOfDays,
          totalWages,
          employeeContribution,
          employerContribution,
          totalContribution: employeeContribution + employerContribution,
          // ESIC portal: reason code 0 = normal; 1 = on leave (0 days)
          reasonCode: noOfDays === 0 ? "1" : "0",
          lastWorkingDay: "",
          missingIP: !ipNumber,
        };
      })
      .filter(Boolean);

    const summary = ecrData.reduce(
      (s, r) => ({
        employees: s.employees + 1,
        totalWages: s.totalWages + r.totalWages,
        employeeContribution: s.employeeContribution + r.employeeContribution,
        employerContribution: s.employerContribution + r.employerContribution,
        totalContribution: s.totalContribution + r.totalContribution,
      }),
      { employees: 0, totalWages: 0, employeeContribution: 0, employerContribution: 0, totalContribution: 0 }
    );

    const hasDraft = payslips.some(p => p.status === "Draft");

    return NextResponse.json({
      success: true,
      data: ecrData,
      summary,
      isSample: false,
      hasDraft,
      message: ecrData.length === 0
        ? "No payroll run (with ESIC deduction) found for this month."
        : hasDraft ? "Draft payroll – not finalised yet." : "",
    });
  } catch (error) {
    console.error("Error generating ESIC ECR:", error);
    return NextResponse.json({ error: "Failed to generate ESIC ECR data" }, { status: 500 });
  }
}
