import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Payslip from "@/lib/db/models/payroll/Payslip";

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

    // Build query: only finalized payslips (or all depending on need, assuming Disbursed/Approved)
    let query = {
      month,
      year,
      isPFApplicable: true,
      status: { $in: ["Approved", "Disbursed", "Processed"] } // usually ECR is for finalized payroll
    };

    const payslips = await Payslip.find(query)
      .populate("employee", "employeeId personalDetails.firstName personalDetails.lastName salaryDetails.uanNumber")
      .lean();

    // Format data for ECR
    const ecrData = payslips.map(payslip => {
      const emp = payslip.employee || {};
      const personal = emp.personalDetails || {};
      const name = `${personal.firstName || ""} ${personal.lastName || ""}`.trim();
      const uan = payslip.pfDetails?.uanNumber || emp.salaryDetails?.uanNumber || "";

      // PF wages usually limited to 15000, but we take basicSalary from payslip
      const epfWages = payslip.basicSalary || 0;
      const epsWages = payslip.basicSalary > 15000 ? 15000 : payslip.basicSalary; // Typically capped at 15000
      const edliWages = epsWages;

      // Find PF in deductions
      const pfDeduction = payslip.deductions?.find(d => d.name === 'Provident Fund (PF)' || d.type === 'Provident Fund (Employee)' || d.type?.includes('PF'))?.amount || 0;

      const employeeContribution = pfDeduction;
      const epsContribution = Math.round(epsWages * 0.0833);
      const employerEpfDiff = Math.max(0, employeeContribution - epsContribution); // 3.67%
      const ncpDays = payslip.lopDays || 0;

      return {
        uan,
        memberName: name,
        grossWages: payslip.grossSalary || 0,
        epfWages,
        epsWages,
        edliWages,
        epfContribution: employeeContribution,
        epsContribution,
        epfEpsDifference: employerEpfDiff,
        ncpDays,
        refundOfAdvances: 0 // Default 0
      };
    });

    return NextResponse.json({ success: true, data: ecrData });

  } catch (error) {
    console.error("Error generating PF ECR:", error);
    return NextResponse.json({ error: "Failed to generate PF ECR data" }, { status: 500 });
  }
}
