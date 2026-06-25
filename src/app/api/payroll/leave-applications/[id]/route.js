import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import LeaveApplication from "@/lib/db/models/payroll/LeaveApplication";
import User from "@/lib/db/models/User";
import Notification from "@/lib/db/models/notifications/NotificationConfig";
import { logActivity } from "@/lib/logger";
import { syncApprovedLeave, revertApprovedLeave } from "@/lib/utils/leaveSync";

// GET single leave application
export async function GET(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;

        const application = await LeaveApplication.findById(id)
            .populate("employee", "personalDetails employeeId")
            .populate("approvedBy", "name email");

        if (!application) {
            return NextResponse.json({ error: "Application not found" }, { status: 404 });
        }

        return NextResponse.json(application);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// UPDATE leave application status (Approve/Reject)
export async function PUT(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const body = await request.json();
        const { status, rejectionReason, approvedBy } = body;

        if (!status || !['Approved', 'Rejected'].includes(status)) {
            return NextResponse.json({ error: "Invalid status" }, { status: 400 });
        }

        const application = await LeaveApplication.findById(id).populate("employee", "personalDetails");
        if (!application) {
            return NextResponse.json({ error: "Application not found" }, { status: 404 });
        }

        const previousStatus = application.status;
        const isPaidLeave = application.leaveType !== 'LWP' && application.leaveType !== 'Other';

        application.status = status;
        if (status === 'Rejected') {
            application.rejectionReason = rejectionReason;
        }
        application.approvedBy = approvedBy;
        application.approvedAt = new Date();

        await application.save();

        // Unified Ledger and Attendance Sync logic
        try {
            if (status === 'Approved' && previousStatus !== 'Approved') {
                await syncApprovedLeave(application._id, approvedBy);
            } else if ((status === 'Rejected' || status === 'Cancelled') && previousStatus === 'Approved') {
                await revertApprovedLeave(application._id, approvedBy);
            }
        } catch (syncErr) {
            console.error("Error syncing leave state:", syncErr);
        }

        // Log activity
        await logActivity({
            action: status.toLowerCase(),
            entity: "LeaveApplication",
            entityId: application._id,
            description: `Leave application for ${application.employee?.personalDetails?.firstName} was ${status.toLowerCase()}`,
            performedBy: {
                userId: approvedBy,
                name: "Admin" // You can pass actual name in body if needed
            },
            details: { rejectionReason },
            req: request
        });

        // 🔔 NOTIFICATION: Notify Employee
        try {
            // Find the User account associated with this Employee ID
            const employeeUser = await User.findOne({ employeeId: application.employee.employeeId });
            if (employeeUser) {
                await Notification.create({
                    type: status === 'Approved' ? 'leave-approval' : 'leave-rejection',
                    title: `Leave ${status}`,
                    message: `Your leave request for ${application.totalDays} days of ${application.leaveType} has been ${status.toLowerCase()}.${status === 'Rejected' && rejectionReason ? ` Reason: ${rejectionReason}` : ''}`,
                    priority: status === 'Rejected' ? 'high' : 'medium',
                    read: false,
                    recipient: employeeUser._id,
                    details: { applicationId: application._id }
                });
            }
        } catch (notifErr) {
            console.error("Error creating notification for leave status update:", notifErr);
        }

        return NextResponse.json(application);
    } catch (error) {
        console.error("Error in PUT /api/payroll/leave-applications/[id]:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
