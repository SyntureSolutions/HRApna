import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import LegacyJVData from '@/lib/db/models/payroll/LegacyJVData';
import ExcelJS from 'exceljs';
import { calculateJVEntries } from '@/lib/utils/jvGlMapping';

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId');
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    if (!orgId || !month || !year) {
      return NextResponse.json({ error: "Missing required fields (orgId, month, year)" }, { status: 400 });
    }

    const records = await LegacyJVData.find({
      organizationId: orgId,
      month: parseInt(month),
      year: parseInt(year)
    });

    if (!records || records.length === 0) {
      return NextResponse.json({ error: "No data found for the selected month and year" }, { status: 404 });
    }

    const rawDataArray = records.map(r => r.rawData);

    // Create a new workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'WorkAxis HRMS';
    workbook.created = new Date();

    // Helper function to create sheet from JSON array
    const createSheet = (sheetName, dataArray) => {
      if (!dataArray || dataArray.length === 0) return;
      const sheet = workbook.addWorksheet(sheetName);
      // Generate headers from the first object's keys
      const headers = Object.keys(dataArray[0]).map(k => ({ header: k, key: k, width: 20 }));
      sheet.columns = headers;
      // Make header bold
      sheet.getRow(1).font = { bold: true };
      // Add rows
      sheet.addRows(dataArray);
    };

    // SHEET 1: Pay Reconciliation JV (Raw 144 columns dump)
    createSheet("Pay Reconciliation", rawDataArray);

    // Calculate specific JVs using the mapping
    const lastDayOfMonth = new Date(parseInt(year), parseInt(month), 0);
    const postingDateStr = `${lastDayOfMonth.getDate().toString().padStart(2, '0')}-${month.padStart(2, '0')}-${year}`;
    
    const jvEntries = calculateJVEntries(rawDataArray, month, year, postingDateStr);

    // Create sub-sheets for each JV type
    if (jvEntries.salary.length > 0) createSheet("Salary JV", jvEntries.salary);
    if (jvEntries.gratuity.length > 0) createSheet("Gratuity JV", jvEntries.gratuity);
    if (jvEntries.pf.length > 0) createSheet("PF JV", jvEntries.pf);
    if (jvEntries.tds.length > 0) createSheet("Income Tax JV", jvEntries.tds);
    if (jvEntries.netPayable.length > 0) createSheet("Net Payable", jvEntries.netPayable);

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();

    // Ensure it's returned as raw binary instead of a stringified object
    return new Response(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="JV_Report_${month}_${year}.xlsx"`,
      }
    });

  } catch (error) {
    console.error("JV Excel Export Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
