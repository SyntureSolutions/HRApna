import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import FieldLocationLog from '@/lib/db/models/payroll/FieldLocationLog';
import Employee from '@/lib/db/models/payroll/Employee';
import { withAuth } from '@/lib/auth/withAuth';

export const dynamic = 'force-dynamic';

// ─── Helper: Build UTC date range for a calendar day in IST (UTC+5:30) ────────
function getISTDayRange(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const startUTC = new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - 330 * 60 * 1000);
  const endUTC   = new Date(Date.UTC(year, month - 1, day + 1, 0, 0, 0) - 330 * 60 * 1000);
  return { startUTC, endUTC };
}

// ─── GET /api/field-tracking/employees?date=YYYY-MM-DD ────────────────────────
async function getFieldEmployeesList(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const dateStr = searchParams.get('date');

    // ✅ Use recordedAt for reliable IST-aware date filtering (works for all records)
    let dateFilter = {};
    if (dateStr) {
      const { startUTC, endUTC } = getISTDayRange(dateStr);
      dateFilter = { recordedAt: { $gte: startUTC, $lt: endUTC } };
    }

    const employeeIds = await FieldLocationLog.distinct('employee', dateFilter);

    const employees = await Employee.find({ _id: { $in: employeeIds } })
      .select('personalDetails.firstName personalDetails.lastName employeeId jobDetails.department jobDetails.designation')
      .sort({ 'personalDetails.firstName': 1 });

    return NextResponse.json({ success: true, employees, total: employees.length });
  } catch (error) {
    console.error('GET /api/field-tracking/employees error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export const GET = withAuth(getFieldEmployeesList, { roles: ['supervisor', 'hr', 'admin', 'org_admin', 'super_admin'] });
