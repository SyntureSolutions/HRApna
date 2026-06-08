import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Payslip from '@/lib/db/models/payroll/Payslip';

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId');
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    // Currently we rely on fetching all payslips for the given filters
    let filter = {};
    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);

    // Fetch payslips with employee populated to get org checking (if needed)
    // Or we can rely on Payslip directly
    const payslips = await Payslip.find(filter).populate({
      path: 'employee',
      select: 'personalDetails employeeId jobDetails',
      match: orgId ? { 'jobDetails.organizationId': orgId } : {}
    });

    // Filter out payslips where employee population failed (meaning it didn't match orgId)
    const validPayslips = orgId ? payslips.filter(p => p.employee !== null) : payslips;

    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;
    let totalLOPDays = 0;

    const employeeReports = validPayslips.map(p => {
      totalGross += p.grossSalary || 0;
      totalDeductions += p.totalDeductions || 0;
      totalNet += p.netSalary || 0;
      totalLOPDays += p.lopDays || 0;

      return {
        payslipId: p.payslipId,
        employeeName: `${p.employee?.personalDetails?.firstName || ''} ${p.employee?.personalDetails?.lastName || ''}`.trim(),
        employeeId: p.employee?.employeeId,
        grossSalary: p.grossSalary,
        deductions: p.totalDeductions,
        netSalary: p.netSalary,
        lopDays: p.lopDays,
        status: p.status
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalGross,
          totalDeductions,
          totalNet,
          totalLOPDays,
          employeeCount: employeeReports.length
        },
        employeeReports
      }
    });

  } catch (error) {
    console.error("Payroll Reports Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
