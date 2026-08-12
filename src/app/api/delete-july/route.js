export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import PayrollRun from '@/lib/db/models/payroll/PayrollRun';
import Payslip from '@/lib/db/models/payroll/Payslip';

export async function GET(request) {
    try {
        await dbConnect();
        const runs = await PayrollRun.find({});
        
        // Find specific runs containing '202607' in the runId just to be safe
        const julyRuns = await PayrollRun.find({ runId: { $regex: '202607' } });
        
        if (julyRuns.length > 0) {
            await PayrollRun.deleteMany({ _id: { $in: julyRuns.map(r => r._id) } });
            await Payslip.deleteMany({ month: julyRuns[0].month, year: julyRuns[0].year });
            return NextResponse.json({ message: "Force deleted July runs by string match", count: julyRuns.length });
        }
        
        return NextResponse.json({ message: "No july runs found via regex", runs: runs.map(r => ({ runId: r.runId, month: r.month, year: r.year, status: r.status })) });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
