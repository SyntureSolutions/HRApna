import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import SalesUser from "@/lib/db/models/sales/SalesUser";

export async function PUT(req, { params }) {
  try {
    await connectDB();
    const { id } = params;
    
    if (!id) return NextResponse.json({ success: false, error: "Missing user ID" }, { status: 400 });

    const body = await req.json();
    
    const updatedUser = await SalesUser.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedUser }, { status: 200 });
  } catch (error) {
    console.error("Update Sales User Error:", error);
    return NextResponse.json({ success: false, error: "Failed to update user" }, { status: 500 });
  }
}
