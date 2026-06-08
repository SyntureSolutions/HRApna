import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import LegacyJVData from '@/lib/db/models/payroll/LegacyJVData';
import * as xlsx from 'xlsx';

export async function POST(request) {
  try {
    await dbConnect();
    const formData = await request.formData();
    const file = formData.get('file');
    const orgId = formData.get('orgId');
    const month = formData.get('month');
    const year = formData.get('year');
    const uploadedBy = formData.get('uploadedBy');

    if (!file || !orgId || !month || !year) {
      return NextResponse.json({ error: "Missing required fields (file, orgId, month, year)" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    
    // Parse the Excel file into an array of JSON objects based on headers
    const rawDataArray = xlsx.utils.sheet_to_json(sheet, { defval: "" });

    if (!rawDataArray || rawDataArray.length === 0) {
      return NextResponse.json({ error: "Uploaded file is empty or improperly formatted" }, { status: 400 });
    }

    const recordsToInsert = rawDataArray.map((row) => ({
      organizationId: orgId,
      month: parseInt(month),
      year: parseInt(year),
      employeeCode: row.EMP_CODE || row.EMPLOYEE_ID || `UNKNOWN-${Math.random()}`,
      employeeName: row.EMP_NAME || "Unknown",
      rawData: row,
      uploadedBy: uploadedBy || null
    }));

    // We use insertMany with ordered: false so duplicates (by the compound index) will fail silently, or we can iterate and upsert.
    // Upserting is safer for re-uploads
    let insertedCount = 0;
    let updatedCount = 0;

    for (const record of recordsToInsert) {
      const result = await LegacyJVData.updateOne(
        { 
          organizationId: record.organizationId, 
          month: record.month, 
          year: record.year, 
          employeeCode: record.employeeCode 
        },
        { $set: record },
        { upsert: true }
      );
      if (result.upsertedCount > 0) insertedCount++;
      else if (result.modifiedCount > 0) updatedCount++;
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${recordsToInsert.length} records.`,
      inserted: insertedCount,
      updated: updatedCount
    });

  } catch (error) {
    console.error("JV Excel Import Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
