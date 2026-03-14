import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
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
      filter.assignedSalesRep = user.id;
    }

    const accounts = await Account.find(filter)
      .populate("assignedSalesRep", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: accounts }, { status: 200 });
  } catch (error) {
    console.error("Fetch Accounts Error:", error);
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

    const count = await Account.countDocuments();
    const accountId = `ACC-${new Date().getFullYear()}-${1001 + count}`;

    const newAccount = new Account({
      ...body,
      accountId,
      assignedSalesRep: body.assignedSalesRep || user.id, 
    });

    await newAccount.save();

    return NextResponse.json({ success: true, data: newAccount }, { status: 201 });
  } catch (error) {
    console.error("Create Account Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
