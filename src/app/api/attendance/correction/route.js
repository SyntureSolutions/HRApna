/**
 * /api/attendance/correction
 *
 * POST — Employee submits an attendance correction request
 * GET  — Employee views their own correction requests (or Supervisor/HR views pending ones)
 */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import AttendanceCorrection from "@/lib/db/models/payroll/AttendanceCorrection";
import Employee from "@/lib/db/models/payroll/Employee";
import { withEmployee } from "@/lib/auth/withAuth";

// ─── POST: Submit correction request ─────────────────────────────────────────
async function submitCorrection(req) {
  try {
    await dbConnect();
    const session = req.session;
    const orgId = req.orgId;
    const body = await req.json();

    const { attendanceDate, requestedIn, requestedOut, requestedStatus, reason } = body;

    if (!attendanceDate || !reason) {
      return NextResponse.json(
        { message: "Attendance date and reason are required." },
        { status: 400 }
      );
    }

    if (!requestedIn && !requestedOut && !requestedStatus) {
      return NextResponse.json(
        { message: "Please provide at least one correction: check-in time, check-out time, or status." },
        { status: 400 }
      );
    }

    // Find the employee record for this user (employee role uses employee._id as session.id)
    const employee = await Employee.findOne({
      _id: session.id,
      "jobDetails.organizationId": orgId,
    }).select("jobDetails.supervisorId");

    if (!employee) {
      return NextResponse.json({ message: "Employee record not found." }, { status: 404 });
    }

    // Check for duplicate request for same date
    const existingRequest = await AttendanceCorrection.findOne({
      employeeId: session.id,
      attendanceDate: new Date(attendanceDate),
      status: { $in: ["PENDING_SUPERVISOR", "PENDING_HR"] },
    });

    if (existingRequest) {
      return NextResponse.json(
        { message: "An open correction request for this date already exists." },
        { status: 409 }
      );
    }

    const correction = await AttendanceCorrection.create({
      employeeId: session.id,
      organizationId: orgId,
      attendanceDate: new Date(attendanceDate),
      requestedIn: requestedIn || null,
      requestedOut: requestedOut || null,
      requestedStatus: requestedStatus || null,
      reason: reason.trim(),
      supervisorId: employee.jobDetails?.supervisorId || null,
      status: "PENDING_SUPERVISOR",
    });

    return NextResponse.json(
      {
        message: "Correction request submitted. Your supervisor will be notified.",
        correctionId: correction._id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/attendance/correction]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

// ─── GET: List correction requests ───────────────────────────────────────────
async function listCorrections(req) {
  try {
    await dbConnect();
    const session = req.session;
    const orgId = req.orgId;
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    let filter = { organizationId: orgId };

    // Role-based filtering
    if (session.role === "employee") {
      // Employee sees only their own
      filter.employeeId = session.id;
    } else if (session.role === "supervisor") {
      // Supervisor sees requests assigned to them at the PENDING_SUPERVISOR stage
      filter.supervisorId = session.id;
      filter.status = status || "PENDING_SUPERVISOR";
    } else {
      // HR/Admin see all or filter by status
      if (status) filter.status = status;
    }

    const corrections = await AttendanceCorrection.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("employeeId", "personalDetails.firstName personalDetails.lastName employeeId")
      .lean();

    const total = await AttendanceCorrection.countDocuments(filter);

    return NextResponse.json({ corrections, total, page });
  } catch (err) {
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

export const POST = withEmployee(submitCorrection);
export const GET = withEmployee(listCorrections);
