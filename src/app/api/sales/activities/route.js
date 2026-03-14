import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import Activity from "@/lib/db/models/sales/Activity";
import Lead from "@/lib/db/models/sales/Lead";
import Opportunity from "@/lib/db/models/sales/Opportunity";
import Account from "@/lib/db/models/sales/Account";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
const getUserFromCookies = (req) => {
  const token = req.cookies.get('authToken')?.value;
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (e) {
    return null;
  }
}

export async function GET(req) {
  try {
    const user = getUserFromCookies(req);
    if (!user || (!user.isSales && user.role !== 'admin')) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    
    let filter = {};
    if (user.role === "Sales Executive") {
      filter.createdBy = user.id;
    }

    const activities = await Activity.find(filter)
      .populate("createdBy", "name")
      .populate("relatedTo.id") // Populates depending on relatedTo.model
      .sort({ date: -1 })
      .lean();

    return NextResponse.json({ success: true, data: activities }, { status: 200 });
  } catch (error) {
    console.error("Fetch Activities Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = getUserFromCookies(req);
    if (!user || (!user.isSales && user.role !== 'admin')) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await req.json();

    const newActivity = new Activity({
      ...body,
      createdBy: user.id, 
    });

    await newActivity.save();

    return NextResponse.json({ success: true, data: newActivity }, { status: 201 });
  } catch (error) {
    console.error("Create Activity Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
