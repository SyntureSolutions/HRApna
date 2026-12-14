import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Reimbursement from '@/lib/db/models/payroll/Reimbursement';
import Notification from '@/lib/db/models/notifications/NotificationConfig';
import Employee from '@/lib/db/models/payroll/Employee';
import { logActivity } from '@/lib/logger';
import { resolveEmployeeId } from '@/lib/services/resolveEmployee';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get('employeeId');
    const status = searchParams.get('status');

    let filter = {};
    if (employeeId) {
      // Match claims saved against either the Employee id or the login User id
      const resolved = await resolveEmployeeId(employeeId);
      filter.employee = { $in: [...new Set([employeeId, resolved].filter(Boolean))] };
    }
    if (status) filter.status = status;

    let reimbursements = await Reimbursement.find(filter)
      .populate('employee', 'personalDetails employeeId')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    // Repair old claims that were saved with the login User id instead of the Employee id,
    // so they show the employee name and get picked up by the payroll run.
    const broken = reimbursements.filter(r => !r.employee || !r.employee.personalDetails);
    if (broken.length > 0) {
      const raw = await Reimbursement.find({ _id: { $in: broken.map(r => r._id) } }, { employee: 1 }).lean();
      let repaired = 0;
      for (const r of raw) {
        const fixedId = await resolveEmployeeId(r.employee?.toString());
        if (fixedId && fixedId !== r.employee?.toString()) {
          await Reimbursement.updateOne({ _id: r._id }, { $set: { employee: fixedId } });
          repaired++;
        }
      }
      if (repaired > 0) {
        reimbursements = await Reimbursement.find(filter)
          .populate('employee', 'personalDetails employeeId')
          .populate('approvedBy', 'name email')
          .sort({ createdAt: -1 });
      }
    }

    return NextResponse.json({ success: true, reimbursements });
  } catch (error) {
    console.error("GET Reimbursements Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();

    // Always store the Employee record id (pages may send the login User id)
    const employeeId = await resolveEmployeeId(body.employee);
    if (!employeeId) {
      return NextResponse.json({ success: false, error: "Employee record not found for this login. Please contact HR." }, { status: 400 });
    }
    body.employee = employeeId;

    const reimbursement = new Reimbursement({
      employee: body.employee,
      expenseCategory: body.expenseCategory,
      amount: body.amount,
      expenseDate: body.expenseDate,
      description: body.description,
      receiptUrl: body.receiptUrl,
      status: 'Pending'
    });

    await reimbursement.save();

    const emp = await Employee.findById(body.employee);

    // Notify HR
    await Notification.create({
      type: 'reimbursement-request',
      title: 'New Reimbursement Claim',
      message: `${emp?.personalDetails?.firstName || 'An employee'} submitted a claim for ₹${body.amount} (${body.expenseCategory}).`,
      organization: emp?.jobDetails?.organizationId,
      employee: body.employee,
      priority: 'medium'
    });

    await logActivity({
      action: "create",
      entity: "Reimbursement",
      entityId: reimbursement._id,
      description: `Reimbursement request of ₹${body.amount} submitted.`,
      performedBy: {
        userId: body.employee,
        name: "Employee"
      },
      req: request
    });

    return NextResponse.json({ success: true, reimbursement });
  } catch (error) {
    console.error("POST Reimbursement Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
