import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import mongoose from "mongoose";
import OvertimeRequest from "@/lib/db/models/payroll/OvertimeRequest";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import { withAuth, withEmployee } from "@/lib/auth/withAuth";

// Helper: resolve Employee ObjectId from session
async function resolveEmployee(session) {
  if (!mongoose.Types.ObjectId.isValid(session.id)) return null;
  const emp = await Employee.findById(session.id).select("_id jobDetails");
  if (emp) return emp;
  const user = await User.findById(session.id).select("employeeId email");
  if (user?.employeeId) return Employee.findOne({ employeeId: user.employeeId }).select("_id jobDetails");
  if (user?.email) return Employee.findOne({ "personalDetails.email": user.email }).select("_id jobDetails");
  return null;
}

// GET — list overtime requests (role-filtered)
async function getOvertimeRequests(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const limit = parseInt(searchParams.get("limit") || "50");
    const session = req.session;

    let filter = {};
    if (status) filter.status = status;

    if (session.role === "employee") {
      const emp = await resolveEmployee(session);
      filter.employee = emp ? emp._id : null;
    } else if (session.role === "supervisor") {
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
      if (!status) filter.status = "Pending_Supervisor";
    } else if (["hr", "admin", "org_admin"].includes(session.role)) {
      if (req.orgId) filter.organizationId = req.orgId;
    }

    const requests = await OvertimeRequest.find(filter)
      .populate("employee", "personalDetails employeeId")
      .sort({ createdAt: -1 })
      .limit(limit);

    return NextResponse.json({ success: true, requests });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// POST — employee submits overtime request
async function createOvertimeRequest(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const session = req.session;

    const emp = await resolveEmployee(session);
    if (!emp) {
      return NextResponse.json({ error: "Employee record not found." }, { status: 400 });
    }

    const { date, hours, reason } = body;
    if (!date || !hours || !reason) {
      return NextResponse.json({ error: "date, hours, and reason are required." }, { status: 400 });
    }

    const request = await OvertimeRequest.create({
      employee: emp._id,
      organizationId: emp.jobDetails?.organizationId || req.orgId,
      date: new Date(date),
      hours: parseFloat(hours),
      reason,
      status: "Pending_Supervisor",
      supervisorId: emp.jobDetails?.supervisorId || null,
    });

    return NextResponse.json({ success: true, request }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export const GET = withAuth(getOvertimeRequests, { roles: ["employee", "supervisor", "hr", "admin", "org_admin"] });
export const POST = withEmployee(createOvertimeRequest);
