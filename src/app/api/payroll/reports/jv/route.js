import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import LegacyJVData from '@/lib/db/models/payroll/LegacyJVData';
import { calculateJVEntries } from '@/lib/utils/jvGlMapping';

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId');
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    if (!orgId || !month || !year) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const records = await LegacyJVData.find({
      organizationId: orgId,
      month: parseInt(month),
      year: parseInt(year)
    });

    if (!records || records.length === 0) {
      return NextResponse.json({ 
        success: true, 
        data: {
          salary: [],
          gratuity: [],
          pf: [],
          tds: [],
          netPayable: [],
          rawRecordsCount: 0
        }
      });
    }

    const rawDataArray = records.map(r => r.rawData);
    const lastDayOfMonth = new Date(parseInt(year), parseInt(month), 0);
    const postingDateStr = `${lastDayOfMonth.getDate().toString().padStart(2, '0')}-${month.padStart(2, '0')}-${year}`;
    
    const jvEntries = calculateJVEntries(rawDataArray, month, year, postingDateStr);

    // Calculate totals for the Pay Register UI
    const summary = rawDataArray.reduce((acc, curr) => {
      acc.basic += parseFloat(curr.BASIC_AMT || 0);
      acc.hra += parseFloat(curr.HRA_AMT || 0);
      acc.grossEarnings += parseFloat(curr.GROSS_INCOME_AMT || 0);
      acc.pf += parseFloat(curr.PF || curr.ANNUAL_PF_AMT / 12 || 0);
      acc.tax += parseFloat(curr.INCOME_TAX || curr.TAX_DEDUCTION_AMT || 0);
      acc.grossDeductions += parseFloat(curr.TOTAL_DEDUCTIONS_AMT || 0);
      acc.netPay += parseFloat(curr.NET_PAY_AMT || 0);
      return acc;
    }, { basic: 0, hra: 0, grossEarnings: 0, pf: 0, tax: 0, grossDeductions: 0, netPay: 0 });

    return NextResponse.json({ 
      success: true, 
      data: {
        ...jvEntries,
        rawRecordsCount: rawDataArray.length,
        previewRecords: rawDataArray.slice(0, 5),
        summary
      } 
    });

  } catch (error) {
    console.error("JV Data Fetch Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
