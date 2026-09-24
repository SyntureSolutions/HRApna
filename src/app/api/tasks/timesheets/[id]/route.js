import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Timesheet from '@/lib/db/models/tasks/Timesheet';
import Employee from '@/lib/db/models/payroll/Employee';
import Notification from '@/lib/db/models/notifications/Notification';
import { logActivity } from '@/lib/logger';

export async function GET(request, { params }) {
    try {
        await dbConnect();
        const timesheet = await Timesheet.findById(params.id)
            .populate('employee', 'personalDetails.firstName personalDetails.lastName employeeId');

        if (!timesheet) return NextResponse.json({ success: false, error: 'Timesheet not found' }, { status: 404 });

        return NextResponse.json({ success: true, timesheet });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    try {
        await dbConnect();
        const body = await request.json();
        const { status, adminNotes, approvedBy } = body;

        const timesheet = await Timesheet.findById(params.id);
        if (!timesheet) return NextResponse.json({ success: false, error: 'Timesheet not found' }, { status: 404 });

        if (status) timesheet.status = status;
        if (adminNotes !== undefined) timesheet.adminNotes = adminNotes;
        if (status === 'Approved') {
            timesheet.approvedBy = approvedBy;
            timesheet.approvedAt = new Date();
        }

        await timesheet.save();

        await logActivity({
            action: status.toLowerCase(),
            entity: "Timesheet",
            entityId: timesheet._id,
            description: `${status} timesheet for week starting ${timesheet.weekStartDate}`,
            req: request
        });

        // 🔔 NOTIFICATION: Notify Employee
        if (status === 'Approved' || status === 'Rejected') {
            try {
                const empDoc = await Employee.findById(timesheet.employee);
                if (empDoc && empDoc.user) {
                    await Notification.create({
                        type: 'timesheet-update',
                        title: `Timesheet ${status}`,
                        message: `Your timesheet for week starting ${new Date(timesheet.weekStartDate).toLocaleDateString()} has been ${status.toLowerCase()}. ${adminNotes ? 'Reason: ' + adminNotes : ''}`,
                        priority: status === 'Rejected' ? 'high' : 'medium',
                        read: false,
                        recipient: empDoc.user,
                        details: { timesheetId: timesheet._id }
                    });
                }
            } catch (notifErr) {
                console.error("Error creating notification for timesheet update:", notifErr);
            }
        }

        return NextResponse.json({ success: true, timesheet });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
