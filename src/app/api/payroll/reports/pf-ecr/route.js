import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Payslip from "@/lib/db/models/payroll/Payslip";

// Payroll runs save payslips as "Draft"; include them so reports reflect the latest run.
const REPORT_STATUSES = ["Draft", "Final", "Approved", "Disbursed", "Processed", "Generated"];
// Fallbacks for old payslips that did not save their wages
const PF_WAGE_CEILING = 15000;
const EPS_EDLI_CEILING = 25000;

const findPFAmount = (payslip) => {
  const row = (payslip.deductions || []).find(d => {
    const t = (d.type || d.name || "").toLowerCase();
    return t === "pf" || t.includes("provident fund") || /\bpf\b/.test(t);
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
      .populate("employee", "employeeId personalDetails.firstName personalDetails.lastName salaryDetails.uanNumber statutoryDetails.uanNumber")
      .lean();

    // Only employees from whom PF was actually deducted
    const ecrData = payslips
      .map(payslip => {
        const employeeContribution = findPFAmount(payslip) || payslip.pfDetails?.employeeContribution || 0;
        if (employeeContribution <= 0) return null;

        const emp = payslip.employee || {};
        const personal = emp.personalDetails || {};
        const name = `${personal.firstName || ""} ${personal.lastName || ""}`.trim() || emp.employeeId || "";
        const uan = payslip.pfDetails?.uanNumber || emp.salaryDetails?.uanNumber || emp.statutoryDetails?.uanNumber || "";

        const basic = payslip.basicSalary || 0;
        // Prefer the wages saved by the payroll run (ceiling from Payroll Settings, e.g. 25,000).
        // Older payslips: back-calculate from the 12% deduction.
        const epfWages = payslip.pfDetails?.pfWages || Math.round(employeeContribution / 0.12) || Math.min(basic, PF_WAGE_CEILING);
        const epsWages = payslip.pfDetails?.epsWages || Math.min(epfWages, EPS_EDLI_CEILING);
        const edliWages = payslip.pfDetails?.epsWages || Math.min(epfWages, EPS_EDLI_CEILING);
        const epsContribution = payslip.pfDetails?.pensionContribution || Math.round(epsWages * 0.0833);
        const employerShare = payslip.pfDetails?.employerContribution || employeeContribution;
        const employerEpfDiff = Math.max(0, employerShare - epsContribution);

        return {
          uan,
          employeeCode: emp.employeeId || "",
          memberName: name,
          grossWages: payslip.grossSalary || 0,
          epfWages,
          epsWages,
          edliWages,
          epfContribution: employeeContribution,
          epsContribution,
          epfEpsDifference: employerEpfDiff,
          ncpDays: payslip.lopDays || payslip.unpaidLeaveDays || 0,
          refundOfAdvances: 0,
          missingUAN: !uan,
        };
      })
      .filter(Boolean);

    const hasDraft = payslips.some(p => p.status === "Draft");

    return NextResponse.json({
      success: true,
      data: ecrData,
      isSample: false,
      hasDraft,
      message: ecrData.length === 0
        ? "No payroll run (with PF deduction) found for this month."
        : hasDraft ? "Draft payroll – not finalised yet." : "",
    });
  } catch (error) {
    console.error("Error generating PF ECR:", error);
    return NextResponse.json({ error: "Failed to generate PF ECR data" }, { status: 500 });
  }
}
