import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Reimbursement from '@/lib/db/models/payroll/Reimbursement';
import Notification from '@/lib/db/models/notifications/NotificationConfig';
import Employee from '@/lib/db/models/payroll/Employee';
import { logActivity } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function PUT(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    const { status, rejectionReason, approvedBy } = body;

    if (!status || !['Approved', 'Rejected'].includes(status)) {
      return NextResponse.json({ success: false, error: "Invalid status" }, { status: 400 });
    }

    const reimbursement = await Reimbursement.findById(id).populate('employee', 'personalDetails');
    if (!reimbursement) {
      return NextResponse.json({ success: false, error: "Reimbursement not found" }, { status: 404 });
    }

    reimbursement.status = status;
    if (status === 'Rejected') {
      reimbursement.rejectionReason = rejectionReason;
    }
    
    // Always record when HR acted, even if the user id is missing from the session
    reimbursement.approvedAt = new Date();
    if (approvedBy) {
      reimbursement.approvedBy = approvedBy;
    }

    await reimbursement.save();

    await logActivity({
      action: status.toLowerCase(),
      entity: "Reimbursement",
      entityId: reimbursement._id,
      description: `Reimbursement for ${reimbursement.employee?.personalDetails?.firstName || 'Employee'} was ${status}`,
      performedBy: {
        userId: approvedBy,
        name: "Admin"
      },
      req: request
    });

    // Notify Employee
    const emp = await Employee.findById(reimbursement.employee._id || reimbursement.employee);
    await Notification.create({
      type: status === 'Approved' ? 'bonus' : 'system', // reuse existing types or add a new one if schema allows
      title: `Reimbursement ${status}`,
      message: `Your reimbursement claim for ₹${reimbursement.amount} has been ${status.toLowerCase()} by HR.`,
      organization: emp?.jobDetails?.organizationId,
      employee: emp?._id,
      priority: 'high'
    });

    return NextResponse.json({ success: true, reimbursement });
  } catch (error) {
    console.error("PUT Reimbursement Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
