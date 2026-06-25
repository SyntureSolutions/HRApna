import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Payslip from '@/lib/db/models/payroll/Payslip';
import Employee from '@/lib/db/models/payroll/Employee';
import { JournalVoucherGenerator } from '@/lib/services/jvGenerator';
import jwt from 'jsonwebtoken';

export const dynamic = 'force-dynamic';

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key_change_me";

export async function GET(req) {
  try {
    await dbConnect();

    const token = req.cookies.get("authToken")?.value;
    if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return NextResponse.json({ success: false, error: "Invalid session" }, { status: 401 });
    }
    
    const organizationId = decoded.organization;

    const { searchParams } = new URL(req.url);
    const month = parseInt(searchParams.get('month')) || 2;
    const year = parseInt(searchParams.get('year')) || 2026;

    // Fetch all payslips for the given month/year and organization
    const payslips = await Payslip.find({ month, year })
      .populate({
        path: 'employee',
        match: { 'jobDetails.organizationId': organizationId },
        select: 'employeeId jobDetails.costCenterId personalDetails',
        populate: {
          path: 'jobDetails.costCenterId',
          select: 'code name'
        }
      });

    // Filter out payslips where the employee doesn't belong to this organization
    const validPayslips = payslips.filter(p => p.employee !== null);

    const jvData = JournalVoucherGenerator.generateAllJVs(validPayslips, month, year);

    return NextResponse.json({ success: true, jvData });
  } catch (error) {
    console.error("JV Posting Report API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
