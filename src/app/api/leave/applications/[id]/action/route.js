/**
 * PATCH /api/leave/applications/[id]/action
 *
 * Flow: Employee submits → Pending_Supervisor
 *   Supervisor approves → Pending_HR
 *   HR approves → Approved (final)
 *   Reject at any stage → Rejected
 */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import LeaveApplication from "@/lib/db/models/payroll/LeaveApplication";
import Leave from "@/lib/db/models/payroll/Leave";
import Employee from "@/lib/db/models/payroll/Employee";
import { withAuth } from "@/lib/auth/withAuth";

async function leaveAction(req, { params }) {
  try {
    await dbConnect();
    const session = req.session;
    const { id } = await params;
    const body = await req.json();
    const { action, note } = body;

    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json({ message: "Action must be 'approve' or 'reject'." }, { status: 400 });
    }

    const leave = await LeaveApplication.findById(id);
    if (!leave) {
      return NextResponse.json({ message: "Leave application not found." }, { status: 404 });
    }

    const role = session.role;

    // ── Supervisor action (1st step) ──────────────────────────────────────────
    if (role === "supervisor") {
      if (leave.status !== "Pending_Supervisor") {
        return NextResponse.json(
          { message: `Cannot act. Current status: ${leave.status}` },
          { status: 400 }
        );
      }

      leave.supervisorId = session.id;
      leave.supervisorActionAt = new Date();
      leave.supervisorNote = note || null;

      if (action === "approve") {
        leave.supervisorAction = "approved";
        leave.status = "Pending_HR"; // Now goes to HR
      } else {
        leave.supervisorAction = "rejected";
        leave.status = "Rejected";
        leave.rejectionReason = note || "Rejected by Supervisor.";
      }

      await leave.save();
      return NextResponse.json({
        message: action === "approve"
          ? "Leave approved by supervisor. Sent to HR for final approval."
          : "Leave rejected by supervisor.",
        leave,
      });
    }

    // ── HR / Admin final action (2nd step) ───────────────────────────────────
    if (["hr", "admin", "org_admin"].includes(role)) {
      if (leave.status !== "Pending_HR") {
        return NextResponse.json(
          { message: `Cannot act. Current status: ${leave.status}` },
          { status: 400 }
        );
      }

      leave.approvedBy = session.id;
      leave.hrAction = action === "approve" ? "approved" : "rejected";
      leave.approvedAt = new Date();

      if (action === "approve") {
        leave.status = "Approved";

        // SYNC WITH PAYROLL LEAVE SUMMARY
        try {
          const employee = await Employee.findById(leave.employee);
          if (employee) {
            const start = new Date(leave.startDate);
            const end = new Date(leave.endDate);
            const month = start.getMonth() + 1;
            const year = start.getFullYear();

            // Find or create monthly summary
            let monthlySummary = await Leave.findOne({
              employeeId: employee._id,
              month,
              year
            });

            if (!monthlySummary) {
              monthlySummary = new Leave({
                employeeId: employee._id,
                employeeCode: employee.employeeId || 'EMP',
                employeeName: `${employee.personalDetails?.firstName || ''} ${employee.personalDetails?.lastName || ''}`.trim() || 'Employee',
                organizationType: employee.organizationType || 'company',
                department: employee.department || 'General',
                month,
                year,
                leaves: []
              });
            }

            // Generate daily entries
            let currentDate = new Date(start);
            while (currentDate <= end) {
              const dateString = currentDate.toISOString().split('T')[0];
              // Avoid duplicates
              const exists = monthlySummary.leaves.some(l => 
                new Date(l.date).toISOString().split('T')[0] === dateString
              );

              if (!exists) {
                const isPaid = !['LWP', 'Unpaid'].includes(leave.leaveType);
                monthlySummary.leaves.push({
                  date: currentDate,
                  leaveType: isPaid ? 'Paid' : 'Unpaid',
                  reason: leave.reason || leave.leaveType,
                  approvedBy: session.id,
                  approvedAt: new Date()
                });
              }
              currentDate.setDate(currentDate.getDate() + 1);
            }

            await monthlySummary.save();
          }
        } catch (syncErr) {
          console.error("Leave Sync Error:", syncErr);
        }

        // Deduct leave balance for Compensatory leaves
        try {
          const employee = await Employee.findById(leave.employee);
          if (employee && leave.leaveType === "Compensatory" && employee.compOffBalance >= leave.totalDays) {
            employee.compOffBalance -= leave.totalDays;
            await employee.save();
          }
        } catch (balErr) {
          console.error("[leaveAction] Balance deduction error:", balErr.message);
        }
      } else {
        leave.status = "Rejected";
        leave.rejectionReason = note || "Rejected by HR.";
      }

      await leave.save();
      return NextResponse.json({
        message: action === "approve"
          ? "Leave approved by HR."
          : "Leave rejected by HR.",
        leave,
      });
    }

    return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
  } catch (err) {
    console.error("[PATCH /api/leave/applications/[id]/action]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

export const PATCH = withAuth(leaveAction, { roles: ["hr", "admin", "org_admin", "supervisor"] });
