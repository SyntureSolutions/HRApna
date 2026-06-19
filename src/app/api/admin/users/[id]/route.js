import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";

export async function PUT(req, { params }) {
  try {
    await connectDB();
    const id = (await params).id;
    const body = await req.json();
    
    const { role, modulePermissions } = body;

    // Validate inputs
    if (!role) {
      return NextResponse.json({ success: false, error: "Role is required." }, { status: 400 });
    }

    const updatedEmployee = await Employee.findByIdAndUpdate(
      id,
      { 
        role, 
        modulePermissions: modulePermissions || [] 
      },
      { new: true, runValidators: true }
    ).select("employeeId personalDetails role modulePermissions");

    if (!updatedEmployee) {
      return NextResponse.json({ success: false, error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedEmployee }, { status: 200 });
  } catch (error) {
    console.error("Update User Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectDB();
    const id = (await params).id;

    // Try deleting from Employee collection first
    const deletedEmployee = await Employee.findByIdAndDelete(id);
    if (deletedEmployee) {
      return NextResponse.json({ success: true, message: "User deleted from Employees collection." }, { status: 200 });
    }

    // Try deleting from User collection if not found in Employee
    const deletedUser = await User.findByIdAndDelete(id);
    if (deletedUser) {
      return NextResponse.json({ success: true, message: "User deleted from Users collection." }, { status: 200 });
    }

    return NextResponse.json({ success: false, error: "User not found." }, { status: 404 });
  } catch (error) {
    console.error("Delete User Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
