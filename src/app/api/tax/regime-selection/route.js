import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import TaxRegimeSelection from "@/lib/db/models/payroll/TaxRegimeSelection";

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { employeeId, financialYear, regimeType, selectedBy } = body;

    // UPSERT: If exists, update; else create
    const selection = await TaxRegimeSelection.findOneAndUpdate(
      { employeeId, financialYear },
      { regimeType, selectedBy },
      { new: true, upsert: true }
    );

    return NextResponse.json({ success: true, data: selection }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const employeeId = searchParams.get("employeeId");
    const financialYear = searchParams.get("financialYear");

    if (!employeeId || !financialYear) {
      return NextResponse.json(
        { success: false, error: "employeeId and financialYear are required" },
        { status: 400 }
      );
    }

    const selection = await TaxRegimeSelection.findOne({ employeeId, financialYear });
    
    // Default to 'Old' if not found
    return NextResponse.json({ success: true, data: selection || { regimeType: "Old" } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
