import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import { AccountingIntegrationService } from "@/lib/services/AccountingService";
import JournalVoucher from "@/lib/db/models/finance/JournalVoucher";
import JournalVoucherEntry from "@/lib/db/models/finance/JournalVoucherEntry";

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { payrollCycleId, month, year, generatedBy } = body;

    if (!payrollCycleId || !month || !year || !generatedBy) {
      return NextResponse.json(
        { success: false, error: "Missing required fields for JV generation." },
        { status: 400 }
      );
    }

    const jv = await AccountingIntegrationService.generatePayrollJV(
      payrollCycleId,
      parseInt(month),
      parseInt(year),
      generatedBy
    );

    return NextResponse.json({ success: true, data: jv }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (id) {
      // Fetch specific JV with its entries
      const jv = await JournalVoucher.findById(id).lean();
      if (!jv) return NextResponse.json({ success: false, error: "JV not found" }, { status: 404 });
      
      const entries = await JournalVoucherEntry.find({ jvId: id }).lean();
      return NextResponse.json({ success: true, data: { ...jv, entries } });
    }

    // Otherwise fetch list of all generated JVs
    const jvs = await JournalVoucher.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: jvs });

  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
