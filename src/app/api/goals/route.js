import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import Goal from "@/lib/db/models/talent/Goal";
import GoalCycle from "@/lib/db/models/talent/GoalCycle";
import Employee from "@/lib/db/models/payroll/Employee";

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    // body: { employeeId, cycleId, goals: [{goalTitle, description, weightage}] }
    const { employeeId, cycleId, goals } = body;

    const employee = await Employee.findOne({ _id: employeeId });
    if (!employee) {
      return NextResponse.json(
        { success: false, error: "Employee not found." },
        { status: 400 }
      );
    }
    // Fallback to Admin ID for existing employees who don't have a supervisor mapped yet
    const supervisorId = employee.jobDetails?.supervisorId || "674e92d8ce08af0109923297";

    const totalWeight = goals.reduce((sum, g) => sum + g.weightage, 0);
    if (totalWeight > 100) {
      return NextResponse.json(
        { success: false, error: "Total goal weightage cannot exceed 100%." },
        { status: 400 }
      );
    }

    const createdGoals = await Promise.all(
      goals.map((g) =>
        Goal.create({
          employeeId,
          supervisorId,
          cycleId,
          goalTitle: g.goalTitle,
          description: g.description,
          weightage: g.weightage,
          status: "Submitted",
        })
      )
    );

    return NextResponse.json({ success: true, data: createdGoals }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const employeeId = searchParams.get("employeeId");
    const supervisorId = searchParams.get("supervisorId");

    await connectDB();
    let query = {};
    if (employeeId) query.employeeId = employeeId;
    if (supervisorId) query.supervisorId = supervisorId;

    const goals = await Goal.find(query).populate("cycleId employeeId");
    return NextResponse.json({ success: true, data: goals });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
