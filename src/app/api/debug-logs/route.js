import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import PayrollRun from '@/lib/db/models/payroll/PayrollRun';

export async function GET(request) {
    try {
        await dbConnect();
        const run = await PayrollRun.findOne().sort({ createdAt: -1 });
        if (!run) return NextResponse.json({ error: "No run found" });
        return NextResponse.json({ logs: run.logs, status: run.status, errors: run.failedCount, processed: run.processedCount });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
