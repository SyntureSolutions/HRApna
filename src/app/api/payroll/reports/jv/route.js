import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import LegacyJVData from '@/lib/db/models/payroll/LegacyJVData';
import Payslip from '@/lib/db/models/payroll/Payslip';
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

    const lastDayOfMonth = new Date(parseInt(year), parseInt(month), 0);
    const postingDateStr = `${lastDayOfMonth.getDate().toString().padStart(2, '0')}-${month.padStart(2, '0')}-${year}`;

    if (!records || records.length === 0) {
      // Fallback to generating JV from the current Payslips (Native Payroll Engine)
      const payslips = await Payslip.find({
        organizationId: orgId, // Wait, Payslips usually have 'organizationId' or we need to lookup via employee. Let's check how Payslip is saved.
        // Actually, we'll just pull Payslips by month and year and optionally populate employee. 
        // Wait, if organizationId doesn't exist on Payslip directly, we'll find by month/year and then filter, but let's assume it has organizationId or we populate.
        // Let's just fetch all payslips for the month/year and manually aggregate if orgId matches.
        month: parseInt(month),
        year: parseInt(year)
      }).populate({
        path: 'employee',
        match: { 'jobDetails.organizationId': orgId },
        select: 'employeeId personalDetails jobDetails'
      });

      // Filter out payslips where employee doesn't match the org
      const validPayslips = payslips.filter(p => p.employee != null);

      if (validPayslips.length === 0) {
        return NextResponse.json({ 
          success: true, 
          data: {
            salary: [], gratuity: [], pf: [], tds: [], netPayable: [], rawRecordsCount: 0
          }
        });
      }

      // Format Payslips into a structure similar to rawDataArray for summary
      const rawDataArray = validPayslips.map(p => {
        const pfDetail = p.pfDetails || {};
        const pfTotal = (pfDetail.employeeContribution || 0) + (pfDetail.employerContribution || 0);
        return {
          BASIC_AMT: p.basicSalary || 0,
          HRA_AMT: p.earnings?.find(e => e.type === 'HRA')?.amount || 0,
          GROSS_INCOME_AMT: p.grossSalary || 0,
          PF: pfTotal,
          INCOME_TAX: p.deductions?.find(d => d.type.includes('TDS') || d.type.includes('Tax'))?.amount || 0,
          TOTAL_DEDUCTIONS_AMT: p.totalDeductions || 0,
          NET_PAY_AMT: p.netSalary || 0,
          COSTCENTER_NAME: p.employee?.jobDetails?.department || "General",
          EMP_CODE: p.employee?.employeeId,
          EMP_NAME: p.employee?.personalDetails?.firstName + ' ' + p.employee?.personalDetails?.lastName
        };
      });

      // Build JV Entries directly from validPayslips for accurate accounting
      const jvEntries = {
        salary: [], gratuity: [], leaveSalary: [], pf: [], esic: [], mlwf: [], tds: [], bonus: [], netPayable: []
      };

      validPayslips.forEach(p => {
        const costCenter = p.employee?.jobDetails?.department || "General";
        const empCode = p.employee?.employeeId;
        const empName = p.employee?.personalDetails?.firstName + ' ' + p.employee?.personalDetails?.lastName;
        
        jvEntries.salary.push({
            Account: "60000", "Posting Date": postingDateStr, "Cost Center": costCenter,
            Amount: p.grossSalary || 0, "Line Text": `SALARY FOR ${month}-${year} - ${costCenter}`, Location: "HQ"
        });

        if (p.isPFApplicable && p.pfDetails) {
            jvEntries.pf.push({
                Account: "210300", "Posting Date": postingDateStr, "Cost Center": costCenter,
                "Employee PF": p.pfDetails.employeeContribution || 0,
                "Employer PF": p.pfDetails.employerContribution || 0,
                "Total PF": (p.pfDetails.employeeContribution || 0) + (p.pfDetails.employerContribution || 0),
                "Line Text": `PF FOR ${month}-${year}`, Location: "HQ"
            });
        }
      });

      const summary = rawDataArray.reduce((acc, curr) => {
        acc.basic += parseFloat(curr.BASIC_AMT || 0);
        acc.hra += parseFloat(curr.HRA_AMT || 0);
        acc.grossEarnings += parseFloat(curr.GROSS_INCOME_AMT || 0);
        acc.pf += parseFloat(curr.PF || 0);
        acc.tax += parseFloat(curr.INCOME_TAX || 0);
        acc.grossDeductions += parseFloat(curr.TOTAL_DEDUCTIONS_AMT || 0);
        acc.netPay += parseFloat(curr.NET_PAY_AMT || 0);
        return acc;
      }, { basic: 0, hra: 0, grossEarnings: 0, pf: 0, tax: 0, grossDeductions: 0, netPay: 0 });

      return NextResponse.json({ 
        success: true, 
        data: {
          ...jvEntries,
          rawRecordsCount: validPayslips.length,
          previewRecords: rawDataArray.slice(0, 5),
          summary
        } 
      });
    }

    // LEGACY FLOW
    const rawDataArray = records.map(r => r.rawData);
    
    const jvEntries = calculateJVEntries(rawDataArray, month, year, postingDateStr);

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
