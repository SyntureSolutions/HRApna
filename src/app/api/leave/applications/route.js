import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import mongoose from "mongoose";
import LeaveApplication from "@/lib/db/models/payroll/LeaveApplication";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import Notification from "@/lib/db/models/notifications/NotificationConfig";
import { withAuth, withEmployee } from "@/lib/auth/withAuth";

// ─── Helper: resolve Employee ObjectId from session ─────────────────────────
async function resolveEmployeeId(session) {
  if (!mongoose.Types.ObjectId.isValid(session.id)) return null;
  // Employee login path: session.id = employee._id directly
  const emp = await Employee.findById(session.id).select("_id jobDetails");
  if (emp) return emp;
  // User login path: look up by employeeId string or email
  const user = await User.findById(session.id).select("employeeId email");
  if (user?.employeeId) {
    return Employee.findOne({ employeeId: user.employeeId }).select("_id jobDetails");
  }
  if (user?.email) {
    return Employee.findOne({ "personalDetails.email": user.email }).select("_id jobDetails");
  }
  return null;
}

async function getLeaveApplications(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const supervisorAction = searchParams.get("supervisorAction");
    const limit = parseInt(searchParams.get("limit") || "50");

    const session = req.session;
    let filter = {};
    if (status) filter.status = status;
    if (supervisorAction) filter.supervisorAction = supervisorAction;

    if (session.role === "employee") {
      const emp = await resolveEmployeeId(session);
      filter.employee = emp ? emp._id : null;
    } else if (session.role === "supervisor") {
      // Supervisor sees leaves waiting for their approval
      const supervisorObjId = new mongoose.Types.ObjectId(session.id);
      const supervisees = await Employee.find({
        $or: [
          { "attendanceApproval.shift1Supervisor": supervisorObjId },
          { "attendanceApproval.shift2Supervisor": supervisorObjId },
          { "jobDetails.reportingManager": supervisorObjId },
          { "jobDetails.supervisorId": supervisorObjId },
        ]
      }).distinct("_id");
      filter.employee = { $in: supervisees };
      // By default, show only those pending supervisor approval
      if (!status) filter.status = "Pending_Supervisor";
    } else if (["hr", "admin", "org_admin"].includes(session.role)) {
      if (req.orgId) filter.organizationId = req.orgId;
      // HR sees only what's waiting for them (unless status filter given)
    }

    const applications = await LeaveApplication.find(filter)
      .populate("employee", "personalDetails employeeId status jobDetails")
      .sort({ createdAt: -1 })
      .limit(limit);

    return NextResponse.json({ success: true, applications });
  } catch (error) {
    console.error("Error in GET /api/leave/applications:", error);
    return NextResponse.json({ message: "Server error: " + error.message }, { status: 500 });
  }
}

async function createLeaveApplication(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const session = req.session;

    const emp = await resolveEmployeeId(session);
    if (!emp) {
      return NextResponse.json({ error: "Employee record not found for your account." }, { status: 400 });
    }

    const orgId = emp.jobDetails?.organizationId || req.orgId;
    const supervisorId = emp.jobDetails?.supervisorId || null;
    const initialStatus = supervisorId ? "Pending_Supervisor" : "Pending_HR";

    const payload = {
      employee: emp._id,
      organizationId: orgId,
      leaveType: body.leaveType,
      startDate: body.startDate,
      endDate: body.endDate,
      totalDays: body.totalDays,
      reason: body.reason,
      contactNumber: body.contactNumber || null,
      addressDuringLeave: body.addressDuringLeave || null,
      isAdvanceLeave: body.isAdvanceLeave || false,
      status: initialStatus,   // ← goes to supervisor first, or direct to HR if no supervisor
      supervisorId: supervisorId,
      supervisorAction: supervisorId ? "Pending" : "Approved",
    };

    const application = await LeaveApplication.create(payload);

    // Create Notification for HR/Admin
    await Notification.create({
      type: 'leave-request',
      title: 'New Leave Request',
      message: `${emp.personalDetails?.firstName || 'An employee'} requested ${body.totalDays} days of ${body.leaveType} leave.`,
      organization: orgId,
      employee: emp._id,
      priority: 'medium'
    });

    return NextResponse.json({ success: true, application }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/leave/applications:", error);
    return NextResponse.json({ error: "Server error: " + error.message }, { status: 500 });
  }
}

export const GET = withAuth(getLeaveApplications, { roles: ["supervisor", "hr", "admin", "org_admin", "employee"] });
export const POST = withEmployee(createLeaveApplication);
