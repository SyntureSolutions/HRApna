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
      isESICApplicable: true,
      status: { $in: ["Approved", "Disbursed", "Processed"] } 
    };

    const payslips = await Payslip.find(query)
      .populate("employee", "employeeId personalDetails.firstName personalDetails.lastName salaryDetails.esicNumber")
      .lean();

    // Format data for ESIC ECR
    const ecrData = payslips.map(payslip => {
      const emp = payslip.employee || {};
      const personal = emp.personalDetails || {};
      const name = `${personal.firstName || ""} ${personal.lastName || ""}`.trim();
      const ipNumber = payslip.esicDetails?.esicNumber || emp.salaryDetails?.esicNumber || "";

      // ESIC is calculated on Gross wages (capped at 21000 usually, but ECR needs the actual wage paid)
      const esicWages = payslip.grossSalary || 0;
      
      const employeeContribution = payslip.deductions?.find(d => d.name === 'Employee State Insurance (ESIC)' || d.type?.includes('ESIC'))?.amount || 0;
      const noOfDays = payslip.presentDays || 0;

      // Reason code is required if noOfDays is 0
      let reasonCode = "0";
      if (noOfDays === 0) {
        reasonCode = "1"; // E.g., Left service, or other reasons. Standard generic reason code for 0 wages.
      }

      return {
        ipNumber: ipNumber,
        ipName: name,
        noOfDays: noOfDays,
        totalWages: esicWages,
        employeeContribution: employeeContribution,
        reasonCode: reasonCode,
        lastWorkingDay: "" // Usually blank unless they left
      };
    });

    return NextResponse.json({ success: true, data: ecrData });

  } catch (error) {
    console.error("Error generating ESIC ECR:", error);
    return NextResponse.json({ error: "Failed to generate ESIC ECR data" }, { status: 500 });
  }
}
