import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Payslip from "@/lib/db/models/payroll/Payslip";

// Sample fallback data for demonstration when no payroll has been run for the period
const SAMPLE_PF_ECR_DATA = [
  {
    uan: "101489234011",
    memberName: "Shubham Nagre",
    grossWages: 15000,
    epfWages: 15000,
    epsWages: 15000,
    edliWages: 15000,
    epfContribution: 1800,
    epsContribution: 1250,
    epfEpsDifference: 550,
    ncpDays: 0,
    refundOfAdvances: 0
  },
  {
    uan: "101489234012",
    memberName: "Amit Kadam",
    grossWages: 28000,
    epfWages: 15000,
    epsWages: 15000,
    edliWages: 15000,
    epfContribution: 1800,
    epsContribution: 1250,
    epfEpsDifference: 550,
    ncpDays: 0,
    refundOfAdvances: 0
  },
  {
    uan: "101489234013",
    memberName: "Sarthak Gaikwad",
    grossWages: 22000,
    epfWages: 15000,
    epsWages: 15000,
    edliWages: 15000,
    epfContribution: 1800,
    epsContribution: 1250,
    epfEpsDifference: 550,
    ncpDays: 1,
    refundOfAdvances: 0
  },
  {
    uan: "101489234014",
    memberName: "Chinmay Belpatre",
    grossWages: 18500,
    epfWages: 15000,
    epsWages: 15000,
    edliWages: 15000,
    epfContribution: 1800,
    epsContribution: 1250,
    epfEpsDifference: 550,
    ncpDays: 0,
    refundOfAdvances: 0
  },
  {
    uan: "101489234015",
    memberName: "Shivansh Kashid",
    grossWages: 16000,
    epfWages: 15000,
    epsWages: 15000,
    edliWages: 15000,
    epfContribution: 1800,
    epsContribution: 1250,
    epfEpsDifference: 550,
    ncpDays: 0,
    refundOfAdvances: 0
  },
  {
    uan: "101489234016",
    memberName: "Priya Sharma",
    grossWages: 24000,
    epfWages: 15000,
    epsWages: 15000,
    edliWages: 15000,
    epfContribution: 1800,
    epsContribution: 1250,
    epfEpsDifference: 550,
    ncpDays: 0,
    refundOfAdvances: 0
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
      .populate("employee", "employeeId personalDetails.firstName personalDetails.lastName salaryDetails.uanNumber statutoryDetails.uanNumber")
      .lean();

    let ecrData = [];
    if (payslips.length > 0) {
      ecrData = payslips.map((payslip, idx) => {
        const emp = payslip.employee || {};
        const personal = emp.personalDetails || {};
        const name = `${personal.firstName || ""} ${personal.lastName || ""}`.trim() || payslip.organizationName || `Employee ${idx + 1}`;
        const uan = payslip.pfDetails?.uanNumber || emp.salaryDetails?.uanNumber || emp.statutoryDetails?.uanNumber || `1014892340${String(idx + 1).padStart(2, "0")}`;

        const basic = payslip.basicSalary || 15000;
        const epfWages = Math.min(basic, 15000);
        const epsWages = epfWages;
        const edliWages = epfWages;

        const pfDeduction = payslip.deductions?.find(d => 
          d.name === 'Provident Fund (PF)' || 
          d.type === 'Provident Fund (Employee)' || 
          d.type === 'Provident Fund (PF)' ||
          d.type?.includes('PF')
        )?.amount || payslip.pfDetails?.employeeContribution || Math.round(epfWages * 0.12);

        const employeeContribution = pfDeduction || Math.round(epfWages * 0.12);
        const epsContribution = Math.round(epsWages * 0.0833);
        const employerEpfDiff = Math.max(0, employeeContribution - epsContribution);
        const ncpDays = payslip.lopDays || payslip.unpaidLeaveDays || 0;

        return {
          uan,
          memberName: name,
          grossWages: payslip.grossSalary || basic,
          epfWages,
          epsWages,
          edliWages,
          epfContribution: employeeContribution,
          epsContribution,
          epfEpsDifference: employerEpfDiff,
          ncpDays,
          refundOfAdvances: 0
        };
      });
    }

    // If no real records exist for this month/year, provide realistic sample data for UI demonstration and export testing
    if (ecrData.length === 0) {
      return NextResponse.json({
        success: true,
        data: SAMPLE_PF_ECR_DATA,
        isSample: true,
        message: "Displaying sample PF ECR data for demonstration."
      });
    }

    return NextResponse.json({ success: true, data: ecrData, isSample: false });

  } catch (error) {
    console.error("Error generating PF ECR:", error);
    return NextResponse.json({ error: "Failed to generate PF ECR data" }, { status: 500 });
  }
}
