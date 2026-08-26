import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Designation from "@/lib/db/models/crm/Designation/Designation";

export async function PUT(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();

    const { name, requiredWorkforce, status, updatedBy } = body;

    const designation = await Designation.findByIdAndUpdate(
      id,
      { $set: { name, requiredWorkforce, status, updatedBy } },
      { new: true, runValidators: true }
    );

    if (!designation) {
      return NextResponse.json({ error: "Designation not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, designation });
  } catch (error) {
    console.error("PUT Designation Error:", error);
    if (error.code === 11000) {
        return NextResponse.json({ error: "A designation with this name already exists in this department." }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;

    const designation = await Designation.findByIdAndDelete(id);
    if (!designation) {
      return NextResponse.json({ error: "Designation not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Designation deleted successfully" });
  } catch (error) {
    console.error("DELETE Designation Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
