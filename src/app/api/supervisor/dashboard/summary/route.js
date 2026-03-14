import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import Goal from "@/lib/db/models/talent/Goal";
import Employee from "@/lib/db/models/payroll/Employee";
import mongoose from "mongoose";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const supervisorId = searchParams.get("supervisorId");

    if (!supervisorId) {
      return NextResponse.json({ success: false, error: "Supervisor ID is required." }, { status: 400 });
    }

    await connectDB();

    // 1. Get employees assigned to this supervisor
    const teamMembers = await Employee.find({ 
      "jobDetails.supervisorId": new mongoose.Types.ObjectId(supervisorId),
      status: "Active"
    }).select("_id personalDetails.firstName personalDetails.lastName jobDetails.designation");

    const teamIds = teamMembers.map(emp => emp._id);

    // 2. Get pending goal approvals (Goals with status 'Submitted')
    const pendingGoals = await Goal.countDocuments({
      supervisorId: new mongoose.Types.ObjectId(supervisorId),
      status: "Submitted"
    });

    // We can expand this with Attendance anomalies, Leave Requests, etc.
    const summary = {
      teamSize: teamMembers.length,
      pendingGoalApprovals: pendingGoals,
      teamMembers,
    };

    return NextResponse.json({ success: true, data: summary });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
