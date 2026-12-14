import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import { GPGroup, GPEmployee } from '@/lib/db/models/grouppayroll';
import { withHR } from '@/lib/auth/withAuth';

export const dynamic = 'force-dynamic';

const EDITABLE = ['name', 'gender', 'state', 'ptState', 'department', 'uan', 'esicNumber', 'pfRule', 'esicApplicable', 'entityId', 'active'];

// Edit one imported employee (e.g. add UAN / ESIC number, fix gender for PT)
async function putHandler(req, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const emp = await GPEmployee.findById(id);
        if (!emp) return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 });

        const group = await GPGroup.findById(emp.group).lean();
        if (!group || (req.orgId && group.organizationId && group.organizationId.toString() !== req.orgId.toString())) {
            return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 });
        }

        const body = await req.json();
        EDITABLE.forEach(k => { if (body[k] !== undefined) emp[k] = body[k]; });
        if (body.fixed) emp.fixed = { ...emp.fixed.toObject(), ...body.fixed };
        await emp.save();
        return NextResponse.json({ success: true, employee: emp });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export const PUT = withHR(putHandler);
