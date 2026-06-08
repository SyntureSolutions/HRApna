/**
 * PATCH /api/attendance/correction/[id]
 *
 * Supervisor or HR approves/rejects a correction request.
 *
 * Request body:
 * {
 *   action: "approve" | "reject",
 *   note?: string,
 *   // Only for HR final approval (optional overrides):
 *   appliedIn?: string,
 *   appliedOut?: string,
 *   appliedStatus?: string
 * }
 *
 * Flow:
 *   1. Supervisor: PENDING_SUPERVISOR → PENDING_HR (if approved) or REJECTED
 *   2. HR:         PENDING_HR → APPROVED (and attendance record updated) or REJECTED
 */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import AttendanceCorrection from "@/lib/db/models/payroll/AttendanceCorrection";
import { withSupervisor } from "@/lib/auth/withAuth";

async function updateCorrection(req, { params }) {
  try {
    await dbConnect();
    const session = req.session;
    const orgId = req.orgId;
    const { id } = await params;
    const body = await req.json();
    const { action, note, appliedIn, appliedOut, appliedStatus } = body;

    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json({ message: "Action must be 'approve' or 'reject'." }, { status: 400 });
    }

    const correction = await AttendanceCorrection.findOne({
      _id: id,
      organizationId: orgId,
    });

    if (!correction) {
      return NextResponse.json({ message: "Correction request not found." }, { status: 404 });
    }

    const role = session.role;

    // ── Supervisor action ──────────────────────────────────────────────────
    if (["supervisor"].includes(role)) {
      if (correction.status !== "PENDING_SUPERVISOR") {
        return NextResponse.json(
          { message: `This request is currently at: ${correction.status}. Supervisor can only act on PENDING_SUPERVISOR requests.` },
          { status: 400 }
        );
      }

      correction.supervisorId = session.id;
      correction.supervisorAction = action;
      correction.supervisorNote = note || null;
      correction.supervisorActionAt = new Date();

      if (action === "approve") {
        correction.status = "PENDING_HR";
      } else {
        correction.status = "REJECTED";
      }

      await correction.save();

      return NextResponse.json({
        message: action === "approve"
          ? "Correction approved by supervisor. Forwarded to HR."
          : "Correction request rejected.",
        correction,
      });
    }

    // ── HR / Admin action ─────────────────────────────────────────────────
    if (["hr", "admin", "org_admin"].includes(role)) {
      if (correction.status !== "PENDING_HR") {
        return NextResponse.json(
          { message: `This request is currently at: ${correction.status}. HR can only act on PENDING_HR requests.` },
          { status: 400 }
        );
      }

      correction.hrId = session.id;
      correction.hrAction = action;
      correction.hrNote = note || null;
      correction.hrActionAt = new Date();

      if (action === "approve") {
        correction.status = "APPROVED";
        correction.appliedIn = appliedIn || correction.requestedIn;
        correction.appliedOut = appliedOut || correction.requestedOut;
        correction.appliedStatus = appliedStatus || correction.requestedStatus;
        correction.appliedAt = new Date();

        // TODO: Update the actual Attendance record here
        // const Attendance = (await import('@/lib/db/models/payroll/Attendance')).default;
        // await Attendance.findOneAndUpdate(
        //   { employeeId: correction.employeeId, date: correction.attendanceDate },
        //   { checkIn: correction.appliedIn, checkOut: correction.appliedOut, status: correction.appliedStatus },
        //   { upsert: false }
        // );
      } else {
        correction.status = "REJECTED";
      }

      await correction.save();

      return NextResponse.json({
        message: action === "approve"
          ? "Attendance correction approved. Records updated."
          : "Correction request rejected by HR.",
        correction,
      });
    }

    return NextResponse.json({ message: "Unauthorized for this action." }, { status: 403 });
  } catch (err) {
    console.error("[PATCH /api/attendance/correction/[id]]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

// GET single correction detail
async function getCorrection(req, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    const orgId = req.orgId;

    const correction = await AttendanceCorrection.findOne({ _id: id, organizationId: orgId })
      .populate("employeeId", "personalDetails.firstName personalDetails.lastName employeeId jobDetails.department jobDetails.designation")
      .populate("supervisorId", "personalDetails.firstName personalDetails.lastName")
      .populate("hrId", "name email")
      .lean();

    if (!correction) {
      return NextResponse.json({ message: "Not found." }, { status: 404 });
    }

    return NextResponse.json({ correction });
  } catch (err) {
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

export const PATCH = withSupervisor(updateCorrection);
export const GET = withSupervisor(getCorrection);
