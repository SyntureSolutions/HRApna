import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import GoalCycle from "@/lib/db/models/talent/GoalCycle";

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { cycleName, startDate, endDate, createdBy } = body;

    const cycle = await GoalCycle.create({
      cycleName,
      startDate,
      endDate,
      createdBy,
    });

    return NextResponse.json({ success: true, data: cycle }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function GET(req) {
  try {
    await connectDB();
    const cycles = await GoalCycle.find().sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: cycles });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
