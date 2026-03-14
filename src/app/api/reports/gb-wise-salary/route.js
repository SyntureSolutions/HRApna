import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";

export async function GET(req) {
  try {
    await connectDB();
    
    // Aggregating salary by Grade Band
    const result = await Employee.aggregate([
      { $match: { status: "Active" } },
      {
        $group: {
          _id: "$jobDetails.gradeBand",
          count: { $sum: 1 },
          totalBasic: { $sum: "$payslipStructure.basicSalary" },
          totalGross: { $sum: "$payslipStructure.grossSalary" },
          totalNet: { $sum: "$payslipStructure.netSalary" },
        },
      },
      {
        $project: {
          gradeBand: "$_id",
          count: 1,
          totalBasic: 1,
          totalGross: 1,
          totalNet: 1,
          _id: 0,
        },
      },
      { $sort: { gradeBand: 1 } }
    ]);

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
