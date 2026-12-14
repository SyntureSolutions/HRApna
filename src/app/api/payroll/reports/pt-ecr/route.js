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

    let query = {
      month,
      year,
      isPTApplicable: true,
      status: { $in: ["Draft", "Final", "Approved", "Disbursed", "Processed", "Generated"] }
    };

    const payslips = await Payslip.find(query)
      .populate("employee", "employeeId personalDetails.firstName personalDetails.lastName")
      .lean();

    // Format data for PT ECR
    const ecrData = payslips.map(payslip => {
      const emp = payslip.employee || {};
      const personal = emp.personalDetails || {};
      const name = `${personal.firstName || ""} ${personal.lastName || ""}`.trim();
      const code = emp.employeeId || "";

      const ptDeduction = payslip.deductions?.find(d => d.name === 'Professional Tax (PT)' || d.type === 'Professional Tax' || d.type?.includes('PT'))?.amount || 0;
      const ptWages = payslip.grossSalary || 0;

      // Ensure we only return rows where PT was actually deducted (or applicable)
      return {
        employeeCode: code,
        employeeName: name,
        grossWages: ptWages,
        ptDeducted: ptDeduction
      };
    });

    // Optionally filter out 0 deductions if they don't need to be in the ECR
    const filteredData = ecrData.filter(d => d.ptDeducted > 0);

    return NextResponse.json({ success: true, data: filteredData });

  } catch (error) {
    console.error("Error generating PT ECR:", error);
    return NextResponse.json({ error: "Failed to generate PT ECR data" }, { status: 500 });
  }
}
