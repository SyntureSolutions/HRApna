import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import SalesUser from "@/lib/db/models/sales/SalesUser";

export async function GET(req) {
  try {
    await connectDB();
    const users = await SalesUser.find({}).sort({ name: 1 }).lean();
    return NextResponse.json({ success: true, data: users }, { status: 200 });
  } catch (error) {
    console.error("Fetch Sales Users Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    
    const { name, email, salesUserId, password, role } = body;

    if (!name || !email || !salesUserId || !password) {
       return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const existing = await SalesUser.findOne({ 
      $or: [{ salesUserId }, { email }] 
    });
    
    if (existing) {
       return NextResponse.json({ success: false, error: "Sales ID or Email already exists" }, { status: 400 });
    }

    const newUser = new SalesUser({
      name,
      email: email.toLowerCase(),
      salesUserId,
      password,
      role: role || "Sales Executive",
      status: "Active"
    });

    await newUser.save();

    return NextResponse.json({ success: true, data: newUser }, { status: 201 });
  } catch (error) {
    console.error("Create Sales User Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
