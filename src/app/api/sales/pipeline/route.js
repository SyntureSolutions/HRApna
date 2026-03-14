import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import Opportunity from "@/lib/db/models/sales/Opportunity";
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
      filter.owner = user.id;
    }

    const opportunities = await Opportunity.find(filter)
      .populate("accountId", "companyName industry")
      .populate("owner", "name")
      .sort({ expectedCloseDate: 1 })
      .lean();

    return NextResponse.json({ success: true, data: opportunities }, { status: 200 });
  } catch (error) {
    console.error("Fetch Pipeline Error:", error);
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

    const count = await Opportunity.countDocuments();
    const opportunityId = `OPP-${new Date().getFullYear()}-${1001 + count}`;

    const newOpp = new Opportunity({
      ...body,
      opportunityId,
      owner: body.owner || user.id, 
    });

    await newOpp.save();

    return NextResponse.json({ success: true, data: newOpp }, { status: 201 });
  } catch (error) {
    console.error("Create Opportunity Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    // Used for drag and drop column updates
    const user = getUserFromCookies(req);
    if (!user || (!user.isSales && user.role !== 'admin')) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { _id, stage } = await req.json();

    if (!_id || !stage) return NextResponse.json({ success: false, error: "Missing ID or Stage" }, { status: 400 });

    const opp = await Opportunity.findByIdAndUpdate(
      _id,
      { $set: { stage } },
      { new: true }
    );

    return NextResponse.json({ success: true, data: opp }, { status: 200 });
  } catch (error) {
    console.error("Update Pipeline Stage Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
