import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import { GPGroup, GPRun, GPPayslip } from '@/lib/db/models/grouppayroll';
import { withHR } from '@/lib/auth/withAuth';

export const dynamic = 'force-dynamic';

async function loadRun(req, id) {
    const run = await GPRun.findById(id);
    if (!run) return { run: null };
    const group = await GPGroup.findById(run.group).lean();
    if (!group || (req.orgId && group.organizationId && group.organizationId.toString() !== req.orgId.toString())) {
        return { run: null };
    }
    return { run, group };
}

// Run + all payslips (reports are built on the page with entity filters)
async function getHandler(req, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const { run, group } = await loadRun(req, id);
        if (!run) return NextResponse.json({ success: false, error: 'Run not found' }, { status: 404 });
        const payslips = await GPPayslip.find({ run: id }).sort({ entityName: 1, empCode: 1 }).lean();
        return NextResponse.json({ success: true, run, group, payslips });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// Lock / unlock a run: { status: 'Locked' | 'Processed' }
async function putHandler(req, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const { run } = await loadRun(req, id);
        if (!run) return NextResponse.json({ success: false, error: 'Run not found' }, { status: 404 });
        const { status } = await req.json();
        if (!['Locked', 'Processed'].includes(status)) {
            return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
        }
        run.status = status;
        await run.save();
        return NextResponse.json({ success: true, run });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// Delete a run and its payslips (only if not locked)
async function deleteHandler(req, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const { run } = await loadRun(req, id);
        if (!run) return NextResponse.json({ success: false, error: 'Run not found' }, { status: 404 });
        if (run.status === 'Locked') {
            return NextResponse.json({ success: false, error: 'Unlock the run before deleting it' }, { status: 400 });
        }
        await GPPayslip.deleteMany({ run: id });
        await GPRun.deleteOne({ _id: id });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export const GET = withHR(getHandler);
export const PUT = withHR(putHandler);
export const DELETE = withHR(deleteHandler);
