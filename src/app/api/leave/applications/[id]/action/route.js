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
import Employee from "@/lib/db/models/payroll/Employee";
import Notification from "@/lib/db/models/notifications/NotificationConfig";
import { withAuth } from "@/lib/auth/withAuth";
import { syncApprovedLeave } from "@/lib/utils/leaveSync";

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

        // Unify ledger, attendance, and leave summary syncing
        await syncApprovedLeave(leave._id, session.id);
      } else {
        leave.status = "Rejected";
        leave.rejectionReason = note || "Rejected by HR.";
      }

      await leave.save();

      // Create Notification for Employee
      await Notification.create({
        type: action === "approve" ? 'leave-approval' : 'leave-rejection',
        title: action === "approve" ? 'Leave Approved' : 'Leave Rejected',
        message: `Your leave request for ${leave.totalDays} days has been ${action === "approve" ? "approved" : "rejected"} by HR.`,
        organization: leave.organizationId,
        employee: leave.employee,
        priority: 'high'
      });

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
