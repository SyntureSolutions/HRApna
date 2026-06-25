import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import LeaveApplication from "@/lib/db/models/payroll/LeaveApplication";
import LeaveLedger from "@/lib/db/models/payroll/LeaveLedger";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import Notification from "@/lib/db/models/notifications/NotificationConfig";
import { logActivity } from "@/lib/logger";

// GET leave applications
export async function GET(request) {
    try {
        await dbConnect();

        const { searchParams } = new URL(request.url);
        const employeeId = searchParams.get("employeeId");
        const status = searchParams.get("status");

        let filter = {};
        if (employeeId) filter.employee = employeeId;
        if (status) filter.status = status;

        const applications = await LeaveApplication.find(filter)
            .populate("employee", "personalDetails employeeId")
            .populate("approvedBy", "name email")
            .sort({ createdAt: -1 });

        return NextResponse.json({ applications });
    } catch (error) {
        console.error("Error in GET /api/payroll/leave-applications:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// SUBMIT a new leave application
export async function POST(request) {
    try {
        await dbConnect();

        const body = await request.json();
        const {
            employeeId,
            leaveType,
            startDate,
            endDate,
            totalDays,
            reason,
            contactNumber,
            addressDuringLeave,
            isAdvanceLeave,
            attachments
        } = body;

        if (!employeeId || !leaveType || !startDate || !endDate || !totalDays || !reason) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Check Leave Ledger Balance for Paid Leaves
        if (leaveType !== 'LWP' && leaveType !== 'Other') {
            const latestLedger = await LeaveLedger.findOne({ 
                employeeId, 
                leaveTypeCode: leaveType 
            }).sort({ effectiveDate: -1, createdAt: -1 });

            const currentBalance = latestLedger ? latestLedger.balanceAfter : 0;

            if (currentBalance < totalDays) {
                return NextResponse.json(
                    { error: `Insufficient leave balance. You have ${currentBalance} ${leaveType} leaves remaining. Please apply for LWP instead.` },
                    { status: 400 }
                );
            }
        }

        const application = await LeaveApplication.create({
            employee: employeeId,
            leaveType,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            totalDays,
            reason,
            contactNumber,
            addressDuringLeave,
            isAdvanceLeave,
            attachments: attachments || [],
            status: "Pending"
        });

        const employee = await Employee.findById(employeeId);

        // Log activity
        await logActivity({
            action: "created",
            entity: "LeaveApplication",
            entityId: application._id,
            description: `New leave application from ${employee?.personalDetails?.firstName || 'Employee'} (${totalDays} days)`,
            performedBy: {
                userId: employeeId,
                name: `${employee?.personalDetails?.firstName} ${employee?.personalDetails?.lastName}`
            },
            req: request
        });

        // 🔔 NOTIFICATION: Notify HR and Admins
        try {
            const hrAdmins = await User.find({ role: { $in: ['hr', 'admin', 'super_admin'] } });
            const notifications = hrAdmins.map(admin => ({
                type: 'leave-request',
                title: 'New Leave Request',
                message: `${employee?.personalDetails?.firstName} ${employee?.personalDetails?.lastName} has applied for ${totalDays} days of ${leaveType} leave.`,
                priority: 'medium',
                read: false,
                recipient: admin._id,
                details: { applicationId: application._id }
            }));
            if (notifications.length > 0) {
                await Notification.insertMany(notifications);
            }
        } catch (notifErr) {
            console.error("Error creating notification for leave request:", notifErr);
        }

        return NextResponse.json(application, { status: 201 });
    } catch (error) {
        console.error("Error in POST /api/payroll/leave-applications:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
