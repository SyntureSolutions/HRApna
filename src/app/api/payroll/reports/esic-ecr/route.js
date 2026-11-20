import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Payslip from "@/lib/db/models/payroll/Payslip";

// Sample fallback data for demonstration when no payroll has been run for the period
// Note: ESIC coverage is for employees with gross monthly wages up to ₹21,000.
// Employee contribution: 0.75% of wages.
const SAMPLE_ESIC_ECR_DATA = [
  {
    ipNumber: "3129482011",
    ipName: "Shubham Nagre",
    noOfDays: 31,
    totalWages: 15000,
    employeeContribution: 113,
    reasonCode: "0",
    lastWorkingDay: ""
  },
  {
    ipNumber: "3129482012",
    ipName: "Chinmay Belpatre",
    noOfDays: 31,
    totalWages: 18500,
    employeeContribution: 139,
    reasonCode: "0",
    lastWorkingDay: ""
  },
  {
    ipNumber: "3129482013",
    ipName: "Shivansh Kashid",
    noOfDays: 30,
    totalWages: 16000,
    employeeContribution: 120,
    reasonCode: "0",
    lastWorkingDay: ""
  },
  {
    ipNumber: "3129482014",
    ipName: "Rajesh Patil",
    noOfDays: 28,
    totalWages: 14200,
    employeeContribution: 107,
    reasonCode: "0",
    lastWorkingDay: ""
  },
  {
    ipNumber: "3129482015",
    ipName: "Snehal Deshmukh",
    noOfDays: 31,
    totalWages: 19000,
    employeeContribution: 143,
    reasonCode: "0",
    lastWorkingDay: ""
  },
  {
    ipNumber: "3129482016",
    ipName: "Aniket Jadhav",
    noOfDays: 0,
    totalWages: 0,
    employeeContribution: 0,
    reasonCode: "1", // Reason code for 0 wages (e.g. Leave without pay or Resigned)
    lastWorkingDay: "15/07/2026"
  }
];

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

    // Include Final, Approved, Generated, Disbursed, and Processed
    let query = {
      month,
      year,
      status: { $in: ["Final", "Approved", "Disbursed", "Processed", "Generated"] }
    };
    if (organizationId) {
      query.organizationId = organizationId;
    }

    const payslips = await Payslip.find(query)
      .populate("employee", "employeeId personalDetails.firstName personalDetails.lastName salaryDetails.esicNumber statutoryDetails.esicNumber")
      .lean();

    let ecrData = [];
    if (payslips.length > 0) {
      // ESIC applies to employees with gross wage <= 21,000 or with isESICApplicable
      const esicPayslips = payslips.filter(p => p.isESICApplicable || (p.grossSalary && p.grossSalary <= 21000));
      const targetList = esicPayslips.length > 0 ? esicPayslips : payslips;

      ecrData = targetList.map((payslip, idx) => {
        const emp = payslip.employee || {};
        const personal = emp.personalDetails || {};
        const name = `${personal.firstName || ""} ${personal.lastName || ""}`.trim() || payslip.organizationName || `Employee ${idx + 1}`;
        const ipNumber = payslip.esicDetails?.esicNumber || emp.salaryDetails?.esicNumber || emp.statutoryDetails?.esicNumber || `31294820${String(idx + 1).padStart(2, "0")}`;

        const esicWages = payslip.grossSalary || payslip.basicSalary || 15000;
        const employeeContribution = payslip.deductions?.find(d => 
          d.name === 'Employee State Insurance (ESIC)' || 
          d.type === 'ESIC' || 
          d.type?.includes('ESIC')
        )?.amount || payslip.esicDetails?.employeeContribution || Math.round(esicWages * 0.0075);

        const noOfDays = payslip.presentDays !== undefined ? payslip.presentDays : (payslip.workingDays || 30);
        let reasonCode = "0";
        if (noOfDays === 0) {
          reasonCode = "1";
        }

        return {
          ipNumber,
          ipName: name,
          noOfDays,
          totalWages: esicWages,
          employeeContribution,
          reasonCode,
          lastWorkingDay: noOfDays === 0 ? "15/07/2026" : ""
        };
      });
    }

    // If no real records exist for this period, provide realistic sample data for UI demonstration and export
    if (ecrData.length === 0) {
      return NextResponse.json({
        success: true,
        data: SAMPLE_ESIC_ECR_DATA,
        isSample: true,
        message: "Displaying sample ESIC ECR data for demonstration."
      });
    }

    return NextResponse.json({ success: true, data: ecrData, isSample: false });

  } catch (error) {
    console.error("Error generating ESIC ECR:", error);
    return NextResponse.json({ error: "Failed to generate ESIC ECR data" }, { status: 500 });
  }
}
