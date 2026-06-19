import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import { PayrollProcessingEngine } from '@/lib/services/payrollEngine';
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

    const payrollRows = await PayrollProcessingEngine.processMonthlyPayroll(month, year, organizationId);
    const jvData = JournalVoucherGenerator.generateAllJVs(payrollRows, month, year);

    return NextResponse.json({ success: true, jvData });
  } catch (error) {
    console.error("JV Posting Report API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
