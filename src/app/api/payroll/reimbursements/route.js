import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Reimbursement from '@/lib/db/models/payroll/Reimbursement';
import { logActivity } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get('employeeId');
    const status = searchParams.get('status');

    let filter = {};
    if (employeeId) filter.employee = employeeId;
    if (status) filter.status = status;

    const reimbursements = await Reimbursement.find(filter)
      .populate('employee', 'personalDetails employeeId')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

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
