import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import { GPGroup, GPEmployee, GPMonthInput, GPRun, GPPayslip } from '@/lib/db/models/grouppayroll';
import { withHR } from '@/lib/auth/withAuth';

export const dynamic = 'force-dynamic';

async function loadGroup(req, id) {
    const group = await GPGroup.findById(id);
    if (!group) return null;
    if (req.orgId && group.organizationId && group.organizationId.toString() !== req.orgId.toString()) return null;
    return group;
}

// Group with all employees (hierarchy view)
async function getHandler(req, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const group = await loadGroup(req, id);
        if (!group) return NextResponse.json({ success: false, error: 'Group not found' }, { status: 404 });
        const employees = await GPEmployee.find({ group: id }).sort({ empCode: 1 }).lean();
        return NextResponse.json({ success: true, group, employees });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// Update group name / entity settings: { name?, entities?: [{ _id, ptState, pfEnabled, esicEnabled, pfCode, esicCode }] }
async function putHandler(req, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const group = await loadGroup(req, id);
        if (!group) return NextResponse.json({ success: false, error: 'Group not found' }, { status: 404 });
        const body = await req.json();
        if (body.name) group.name = body.name;
        (body.entities || []).forEach(upd => {
            const ent = group.entities.id(upd._id);
            if (!ent) return;
            ['name', 'ptState', 'pfEnabled', 'esicEnabled', 'pfCode', 'esicCode'].forEach(k => {
                if (upd[k] !== undefined) ent[k] = upd[k];
            });
        });
        await group.save();
        return NextResponse.json({ success: true, group });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// Delete the group and everything imported for it (demo reset). Main HRMS data is untouched.
async function deleteHandler(req, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const group = await loadGroup(req, id);
        if (!group) return NextResponse.json({ success: false, error: 'Group not found' }, { status: 404 });
        await Promise.all([
            GPPayslip.deleteMany({ group: id }),
            GPRun.deleteMany({ group: id }),
            GPMonthInput.deleteMany({ group: id }),
            GPEmployee.deleteMany({ group: id }),
        ]);
        await GPGroup.deleteOne({ _id: id });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export const GET = withHR(getHandler);
export const PUT = withHR(putHandler);
export const DELETE = withHR(deleteHandler);
