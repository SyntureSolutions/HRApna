import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import { GPGroup, GPEmployee, GPRun } from '@/lib/db/models/grouppayroll';
import { withHR } from '@/lib/auth/withAuth';
import Organization from '@/lib/db/models/Organization';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

const orgFilter = (req) => (req.orgId ? { organizationId: req.orgId } : {});

// List groups (with entity employee counts and runs)
async function getHandler(req) {
    try {
        await dbConnect();
        const groups = await GPGroup.find(orgFilter(req)).sort({ createdAt: -1 }).lean();
        const ids = groups.map(g => g._id);
        const counts = await GPEmployee.aggregate([
            { $match: { group: { $in: ids }, active: true } },
            { $group: { _id: '$entityId', count: { $sum: 1 } } },
        ]);
        const countMap = Object.fromEntries(counts.map(c => [c._id.toString(), c.count]));
        const runs = await GPRun.find({ group: { $in: ids } }).sort({ year: -1, month: -1 }).lean();

        // Name of the logged-in user's organization (top of the hierarchy)
        let organization = null;
        if (req.orgId && mongoose.Types.ObjectId.isValid(String(req.orgId))) {
            const org = await Organization.findById(req.orgId).select('companyName name').lean();
            if (org) organization = { _id: org._id, name: org.companyName || org.name };
        }

        return NextResponse.json({
            success: true,
            organization,
            groups: groups.map(g => ({
                ...g,
                entities: g.entities.map(e => ({ ...e, employeeCount: countMap[e._id.toString()] || 0 })),
                employeeCount: g.entities.reduce((s, e) => s + (countMap[e._id.toString()] || 0), 0),
                runs: runs.filter(r => r.group.toString() === g._id.toString()),
            })),
        });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// Create a group manually: { name, entities: [{ name, ptState }] }
async function postHandler(req) {
    try {
        await dbConnect();
        const body = await req.json();
        if (!body.name?.trim()) {
            return NextResponse.json({ success: false, error: 'Group name is required' }, { status: 400 });
        }
        const group = await GPGroup.create({
            name: body.name.trim(),
            organizationId: req.orgId || undefined,
            entities: (body.entities || []).filter(e => e.name?.trim()).map(e => ({
                name: e.name.trim(), ptState: e.ptState || 'MH',
            })),
        });
        return NextResponse.json({ success: true, group });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export const GET = withHR(getHandler);
export const POST = withHR(postHandler);
