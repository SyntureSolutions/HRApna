import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import GoalReview from "@/lib/db/models/talent/GoalReview";
import Goal from "@/lib/db/models/talent/Goal";

export async function POST(req, { params }) {
  try {
    await connectDB();
    const id = (await params).id;
    const body = await req.json();
    const { reviewerId, rating, supervisorComment } = body;

    const review = await GoalReview.create({
      goalId: id,
      reviewerId,
      rating,
      supervisorComment,
    });

    await Goal.findByIdAndUpdate(id, { status: "Approved" });

    return NextResponse.json({ success: true, data: review }, { status: 201 });
  } catch (error) {
    console.error("GOAL REVIEW ERROR:", error.message, error.stack);
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
