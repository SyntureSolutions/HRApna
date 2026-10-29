import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import FieldLocationLog from '@/lib/db/models/payroll/FieldLocationLog';
import Employee from '@/lib/db/models/payroll/Employee';
import { withAuth } from '@/lib/auth/withAuth';

export const dynamic = 'force-dynamic';

// ─── Helper: Build UTC date range for a calendar day in IST (UTC+5:30) ────────
// IST is UTC+5:30, so IST day "2026-10-28" starts at 2026-10-27T18:30:00Z
function getISTDayRange(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const startUTC = new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - 330 * 60 * 1000);
  const endUTC   = new Date(Date.UTC(year, month - 1, day + 1, 0, 0, 0) - 330 * 60 * 1000);
  return { startUTC, endUTC };
}

// ─── GET /api/field-tracking/history ──────────────────────────────────────────
async function getFieldHistory(req) {
  try {
    await dbConnect();
    const session = req.session;
    const { searchParams } = new URL(req.url);

    const employeeId = searchParams.get('employeeId');
    const dateStr    = searchParams.get('date');
    const page       = parseInt(searchParams.get('page')  || '1');
    const limit      = parseInt(searchParams.get('limit') || '50');

    let targetEmployeeId;

    if (session.role === 'employee') {
      const emp = await Employee.findById(session.id).select('_id');
      if (!emp) return NextResponse.json({ error: 'Employee not found.' }, { status: 404 });
      targetEmployeeId = emp._id;
    } else {
      if (!employeeId) {
        return NextResponse.json({ error: 'employeeId is required.' }, { status: 400 });
      }
      targetEmployeeId = employeeId;
    }

    let logs = [];
    let total = 0;

    if (dateStr) {
      // ✅ Query by recordedAt (IST-aware) — works for ALL records regardless of how dutyDate was stored
      const { startUTC, endUTC } = getISTDayRange(dateStr);

      // Primary: query by recordedAt (the actual GPS capture time — always reliable)
      const filter = {
        employee: targetEmployeeId,
        recordedAt: { $gte: startUTC, $lt: endUTC }
      };

      [logs, total] = await Promise.all([
        FieldLocationLog.find(filter)
          .sort({ recordedAt: 1 })
          .skip((page - 1) * limit)
          .limit(limit),
        FieldLocationLog.countDocuments(filter)
      ]);
    } else {
      // No date filter — return all logs for this employee
      const filter = { employee: targetEmployeeId };
      [logs, total] = await Promise.all([
        FieldLocationLog.find(filter)
          .sort({ recordedAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit),
        FieldLocationLog.countDocuments(filter)
      ]);
    }

    return NextResponse.json({
      success: true,
      logs,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('GET /api/field-tracking/history error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export const GET = withAuth(getFieldHistory, { roles: ['employee', 'supervisor', 'hr', 'admin', 'org_admin', 'super_admin'] });
