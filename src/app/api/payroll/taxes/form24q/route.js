import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Payslip from "@/lib/db/models/payroll/Payslip";
import Employee from "@/lib/db/models/payroll/Employee";
import ExcelJS from "exceljs";

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const financialYear = searchParams.get('financialYear');
    const quarter = searchParams.get('quarter');

    if (!financialYear || !quarter) {
      return NextResponse.json({ success: false, error: "Financial Year and Quarter are required" }, { status: 400 });
    }

    // Determine months for the given quarter
    // Financial year starts in April. Q1=Apr-Jun, Q2=Jul-Sep, Q3=Oct-Dec, Q4=Jan-Mar
    let startMonth, endMonth;
    let calendarYearStart = parseInt(financialYear.split('-')[0]);
    let calendarYearEnd = 2000 + parseInt(financialYear.split('-')[1]);
    
    let yearQuery = calendarYearStart;
    
    if (quarter === 'Q1') {
      startMonth = 4; endMonth = 6;
    } else if (quarter === 'Q2') {
      startMonth = 7; endMonth = 9;
    } else if (quarter === 'Q3') {
      startMonth = 10; endMonth = 12;
    } else if (quarter === 'Q4') {
      startMonth = 1; endMonth = 3;
      yearQuery = calendarYearEnd;
    } else {
      return NextResponse.json({ success: false, error: "Invalid quarter" }, { status: 400 });
    }

    // Query payslips for the quarter
    const matchQuery = {
        month: { $gte: startMonth, $lte: endMonth },
        year: yearQuery
    };

    // Aggregate payslip data per employee
    const aggregatedData = await Payslip.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: "$employee",
          totalGrossSalary: { $sum: "$grossSalary" },
          deductions: { $push: "$deductions" }
        }
      }
    ]);

    // Populate Employee Data
    await Employee.populate(aggregatedData, { path: '_id', select: 'personalDetails jobDetails' });

    // Build the Excel file
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "HRMS System";
    workbook.created = new Date();

    const sheet = workbook.addWorksheet(`Form 24Q ${quarter} ${financialYear}`);

    // Standard columns for 24Q e-TDS return Annexure I
    sheet.columns = [
      { header: "Sr. No", key: "sr_no", width: 8 },
      { header: "Employee Reference No", key: "emp_id", width: 15 },
      { header: "PAN of the Employee", key: "pan", width: 15 },
      { header: "Name of the Employee", key: "name", width: 30 },
      { header: "Total Amount Paid / Credited (Rs.)", key: "amount_paid", width: 25 },
      { header: "Total TDS Deducted (Rs.)", key: "tds_deducted", width: 20 },
      { header: "Date of Deduction", key: "date", width: 15 },
      { header: "Remarks", key: "remarks", width: 20 }
    ];

    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
    };

    let srNo = 1;
    for (const record of aggregatedData) {
      if (!record._id) continue;

      const employee = record._id;
      const pan = employee.personalDetails?.panNumber || 'PANNOTAVBL';
      const name = `${employee.personalDetails?.firstName} ${employee.personalDetails?.lastName}`;
      const empId = employee.jobDetails?.employeeId || '';
      
      // Calculate TDS
      let totalTDS = 0;
      for (const deductionList of record.deductions) {
          for (const deduction of deductionList) {
              // Looking for TDS deduction type
              if (deduction.type && (deduction.type.toUpperCase() === 'TDS' || deduction.type.toUpperCase() === 'INCOME TAX')) {
                  totalTDS += deduction.amount || 0;
              }
          }
      }

      sheet.addRow({
        sr_no: srNo++,
        emp_id: empId,
        pan: pan,
        name: name,
        amount_paid: record.totalGrossSalary,
        tds_deducted: totalTDS,
        date: `End of ${quarter}`, // Simplified for Annexure I bulk
        remarks: totalTDS > 0 ? '' : 'No TDS'
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="Form_24Q_${quarter}_${financialYear}.xlsx"`
      }
    });

  } catch (error) {
    console.error("Form 24Q Generation Error:", error);
    return NextResponse.json({ success: false, error: "Failed to generate Form 24Q" }, { status: 500 });
  }
}
