import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import { PayrollProcessingEngine } from '@/lib/services/payrollEngine';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const month = parseInt(searchParams.get('month')) || 2;
    const year = parseInt(searchParams.get('year')) || 2026;

    const data = await PayrollProcessingEngine.processMonthlyPayroll(month, year);
    return NextResponse.json({ success: true, count: data.length, data });
  } catch (error) {
    console.error("Reconciliation Report API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
