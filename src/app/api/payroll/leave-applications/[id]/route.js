import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import LeaveApplication from "@/lib/db/models/payroll/LeaveApplication";
import Attendance from "@/lib/db/models/payroll/Attendance";
import LeaveLedger from "@/lib/db/models/payroll/LeaveLedger";
import { logActivity } from "@/lib/logger";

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

        // Leave Ledger Logic
        if (isPaidLeave) {
            if (status === 'Approved' && previousStatus !== 'Approved') {
                // Debit the balance
                const latestLedger = await LeaveLedger.findOne({
                    employeeId: application.employee._id,
                    leaveTypeCode: application.leaveType
                }).sort({ effectiveDate: -1, createdAt: -1 });

                const currentBalance = latestLedger ? latestLedger.balanceAfter : 0;

                await LeaveLedger.create({
                    employeeId: application.employee._id,
                    leaveTypeCode: application.leaveType,
                    transactionType: 'Debit',
                    days: application.totalDays,
                    balanceBefore: currentBalance,
                    balanceAfter: currentBalance - application.totalDays,
                    referenceId: application._id,
                    effectiveDate: new Date(),
                    remarks: `Leave Approved: ${application.reason}`
                });
            } else if ((status === 'Rejected' || status === 'Cancelled') && previousStatus === 'Approved') {
                // Refund the balance
                const latestLedger = await LeaveLedger.findOne({
                    employeeId: application.employee._id,
                    leaveTypeCode: application.leaveType
                }).sort({ effectiveDate: -1, createdAt: -1 });

                const currentBalance = latestLedger ? latestLedger.balanceAfter : 0;

                await LeaveLedger.create({
                    employeeId: application.employee._id,
                    leaveTypeCode: application.leaveType,
                    transactionType: 'Adjustment',
                    days: application.totalDays,
                    balanceBefore: currentBalance,
                    balanceAfter: currentBalance + application.totalDays,
                    referenceId: application._id,
                    effectiveDate: new Date(),
                    remarks: `Leave ${status} (Refund): ${application.reason}`
                });
            }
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

        // Update Attendance based on Leave Approval
        if (status === 'Approved') {
            const startDate = new Date(application.startDate);
            const endDate = new Date(application.endDate);
            
            // Normalize times to start of day to avoid timezone drift in loop
            startDate.setHours(0, 0, 0, 0);
            endDate.setHours(0, 0, 0, 0);

            for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
                // Optionally skip weekends here if company policy dictates (e.g., d.getDay() !== 0 && d.getDay() !== 6)
                // For now, we apply to all requested days.
                
                const attendanceDate = new Date(d);
                const startOfDay = new Date(attendanceDate);
                startOfDay.setHours(0, 0, 0, 0);
                const endOfDay = new Date(attendanceDate);
                endOfDay.setHours(23, 59, 59, 999);

                await Attendance.findOneAndUpdate(
                    {
                        employee: application.employee._id,
                        date: { $gte: startOfDay, $lte: endOfDay }
                    },
                    {
                        $set: {
                            employee: application.employee._id,
                            date: startOfDay, // Normalize date
                            status: 'Leave',
                            leaveType: application.leaveType, // Important for LWP vs Paid
                            notes: `Approved Leave Application: ${application.reason}`
                        }
                    },
                    { upsert: true, new: true }
                );
            }
        } else if (status === 'Rejected' || status === 'Cancelled') {
            // Revert attendance if previously approved
            const startDate = new Date(application.startDate);
            const endDate = new Date(application.endDate);
            startDate.setHours(0, 0, 0, 0);
            endDate.setHours(23, 59, 59, 999);

            await Attendance.updateMany(
                {
                    employee: application.employee._id,
                    date: { $gte: startDate, $lte: endDate },
                    status: 'Leave',
                    leaveType: application.leaveType
                },
                {
                    $set: { status: 'Absent', leaveType: null, notes: 'Leave Rejected/Cancelled' }
                }
            );
        }

        return NextResponse.json(application);
    } catch (error) {
        console.error("Error in PUT /api/payroll/leave-applications/[id]:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
