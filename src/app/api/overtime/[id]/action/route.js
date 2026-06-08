/**
 * PATCH /api/overtime/[id]/action
 * Flow: Employee → Pending_Supervisor → Supervisor approves → Pending_HR → HR approves → Approved
 */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import OvertimeRequest from "@/lib/db/models/payroll/OvertimeRequest";
import { withAuth } from "@/lib/auth/withAuth";

async function overtimeAction(req, { params }) {
  try {
    await dbConnect();
    const session = req.session;
    const { id } = await params;
    const { action, note } = await req.json();

    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json({ message: "Action must be 'approve' or 'reject'." }, { status: 400 });
    }

    const ot = await OvertimeRequest.findById(id);
    if (!ot) {
      return NextResponse.json({ message: "Overtime request not found." }, { status: 404 });
    }

    const role = session.role;

    // ── Supervisor (1st step) ────────────────────────────────────────────────
    if (role === "supervisor") {
      if (ot.status !== "Pending_Supervisor") {
        return NextResponse.json({ message: `Cannot act. Current status: ${ot.status}` }, { status: 400 });
      }

      ot.supervisorId = session.id;
      ot.supervisorActionAt = new Date();
      ot.supervisorNote = note || null;

      if (action === "approve") {
        ot.supervisorAction = "approved";
        ot.status = "Pending_HR";
      } else {
        ot.supervisorAction = "rejected";
        ot.status = "Rejected";
        ot.rejectionReason = note || "Rejected by Supervisor.";
      }

      await ot.save();
      return NextResponse.json({
        message: action === "approve"
          ? "Overtime approved by supervisor. Sent to HR for final approval."
          : "Overtime rejected by supervisor.",
        request: ot,
      });
    }

    // ── HR final action (2nd step) ───────────────────────────────────────────
    if (["hr", "admin", "org_admin"].includes(role)) {
      if (ot.status !== "Pending_HR") {
        return NextResponse.json({ message: `Cannot act. Current status: ${ot.status}` }, { status: 400 });
      }

      ot.approvedBy = session.id;
      ot.hrAction = action === "approve" ? "approved" : "rejected";
      ot.approvedAt = new Date();

      if (action === "approve") {
        ot.status = "Approved";
        ot.adminNotes = note || null;
      } else {
        ot.status = "Rejected";
        ot.rejectionReason = note || "Rejected by HR.";
      }

      await ot.save();
      return NextResponse.json({
        message: action === "approve" ? "Overtime approved by HR." : "Overtime rejected by HR.",
        request: ot,
      });
    }

    return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
  } catch (err) {
    console.error("[PATCH /api/overtime/[id]/action]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

export const PATCH = withAuth(overtimeAction, { roles: ["supervisor", "hr", "admin", "org_admin"] });
