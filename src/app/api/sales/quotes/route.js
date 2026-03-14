import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import Quotation from "@/lib/db/models/sales/Quotation";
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
      filter.createdBy = user.id;
    }

    const quotes = await Quotation.find(filter)
      .populate("opportunityId", "dealName")
      .populate("accountId", "companyName")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: quotes }, { status: 200 });
  } catch (error) {
    console.error("Fetch Quotations Error:", error);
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

    const count = await Quotation.countDocuments();
    const quoteId = `QT-${new Date().getFullYear()}-${1001 + count}`;

    const newQuote = new Quotation({
      ...body,
      quoteId,
      createdBy: user.id, 
    });

    await newQuote.save();

    return NextResponse.json({ success: true, data: newQuote }, { status: 201 });
  } catch (error) {
    console.error("Create Quotation Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
