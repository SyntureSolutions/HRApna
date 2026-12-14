import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import { GPGroup, GPEmployee, GPMonthInput, GPRun, GPPayslip } from '@/lib/db/models/grouppayroll';
import { calculatePayslip } from '@/lib/grouppayroll/engine';
import { withHR } from '@/lib/auth/withAuth';

export const dynamic = 'force-dynamic';

const sumBy = (rows, fn) => rows.reduce((s, r) => s + (Number(fn(r)) || 0), 0);

function totalsOf(payslips) {
    return {
        employees: payslips.length,
        gross: sumBy(payslips, p => p.calc.earnedGross),
        incentive: sumBy(payslips, p => p.calc.incentive),
        pf: sumBy(payslips, p => p.calc.pf),
        pfEmployer: sumBy(payslips, p => p.calc.pfEmployer),
        esic: sumBy(payslips, p => p.calc.esic),
        esicEmployer: sumBy(payslips, p => p.calc.esicEmployer),
        pt: sumBy(payslips, p => p.calc.pt),
        tds: sumBy(payslips, p => p.calc.tds),
        advance: sumBy(payslips, p => p.calc.advance),
        totalDeductions: sumBy(payslips, p => p.calc.totalDeductions),
        net: sumBy(payslips, p => p.calc.net),
        matchesSheet: payslips.filter(p => p.difference !== null && Math.abs(p.difference) <= 1).length,
    };
}

// List runs of a group: GET ?groupId=
async function getHandler(req) {
    try {
        await dbConnect();
        const groupId = new URL(req.url).searchParams.get('groupId');
        if (!groupId) return NextResponse.json({ success: false, error: 'groupId is required' }, { status: 400 });
        const runs = await GPRun.find({ group: groupId }).sort({ year: -1, month: -1 }).lean();
        return NextResponse.json({ success: true, runs });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// One-click run for ALL entities of the group: { groupId, month, year }
async function postHandler(req) {
    try {
        await dbConnect();
        const { groupId, month, year } = await req.json();
        const m = Number(month), y = Number(year);
        if (!groupId || !m || !y) {
            return NextResponse.json({ success: false, error: 'groupId, month and year are required' }, { status: 400 });
        }

        const group = await GPGroup.findById(groupId).lean();
        if (!group || (req.orgId && group.organizationId && group.organizationId.toString() !== req.orgId.toString())) {
            return NextResponse.json({ success: false, error: 'Group not found' }, { status: 404 });
        }

        const existingRun = await GPRun.findOne({ group: groupId, month: m, year: y });
        if (existingRun?.status === 'Locked') {
            return NextResponse.json({ success: false, error: 'This month is locked and cannot be re-run' }, { status: 400 });
        }

        const employees = await GPEmployee.find({ group: groupId, active: true }).lean();
        const inputs = await GPMonthInput.find({ group: groupId, month: m, year: y }).lean();
        const inputByEmp = Object.fromEntries(inputs.map(i => [i.employee.toString(), i]));
        const entityById = Object.fromEntries(group.entities.map(e => [e._id.toString(), e]));
        const daysInMonth = new Date(y, m, 0).getDate();

        const run = existingRun || await GPRun.create({ group: groupId, month: m, year: y });

        const payslips = employees.map(emp => {
            const entity = entityById[emp.entityId.toString()] || {};
            // No imported attendance for this month -> full month paid, no one-off amounts
            const input = inputByEmp[emp._id.toString()] || { daysInMonth, paidDays: daysInMonth };
            const calc = calculatePayslip(emp, input, entity, m);
            const sheetNet = input.sheet && input.sheet.net ? Math.round(input.sheet.net) : null;
            return {
                run: run._id,
                group: groupId,
                entityId: emp.entityId,
                entityName: entity.name || '',
                employee: emp._id,
                empCode: emp.empCode,
                name: emp.name,
                gender: emp.gender,
                state: emp.state,
                department: emp.department,
                uan: emp.uan,
                esicNumber: emp.esicNumber,
                month: m,
                year: y,
                pfRule: emp.pfRule,
                fixed: emp.fixed,
                calc,
                sheetNet,
                difference: sheetNet === null ? null : calc.net - sheetNet,
            };
        });

        await GPPayslip.deleteMany({ run: run._id });
        if (payslips.length) await GPPayslip.insertMany(payslips);

        const byEntity = group.entities.map(e => ({
            entityId: e._id,
            name: e.name,
            ...totalsOf(payslips.filter(p => p.entityId.toString() === e._id.toString())),
        }));

        run.totals = { ...totalsOf(payslips), byEntity };
        run.processedAt = new Date();
        run.status = 'Processed';
        await run.save();

        return NextResponse.json({ success: true, run });
    } catch (error) {
        console.error('Group payroll run error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export const GET = withHR(getHandler);
export const POST = withHR(postHandler);
