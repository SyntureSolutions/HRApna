import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import Lead from "@/lib/db/models/sales/Lead";
import { headers } from "next/headers";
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
    
    // Admins and Sales Heads see all leads.
    // Managers might see team leads. Execs see only their assigned leads.
    let filter = {};
    if (user.role === "Sales Executive") {
      filter.assignedSalesUser = user.id;
    }

    const leads = await Lead.find(filter)
      .populate("assignedSalesUser", "name email salesUserId")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: leads }, { status: 200 });
  } catch (error) {
    console.error("Fetch Leads Error:", error);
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

    // Auto-generate Lead ID
    const count = await Lead.countDocuments();
    const leadId = `LD-${new Date().getFullYear()}-${1001 + count}`;

    const newLead = new Lead({
      ...body,
      leadId,
      assignedSalesUser: body.assignedSalesUser || user.id, // default to self
    });

    await newLead.save();

    return NextResponse.json({ success: true, data: newLead }, { status: 201 });
  } catch (error) {
    console.error("Create Lead Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
