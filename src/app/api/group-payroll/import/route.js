import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import { GPGroup, GPEmployee, GPMonthInput } from '@/lib/db/models/grouppayroll';
import { parseSalarySheet } from '@/lib/grouppayroll/importSheet';
import { withHR } from '@/lib/auth/withAuth';

export const dynamic = 'force-dynamic';

/**
 * POST multipart/form-data
 *   file      – the salary sheet (.xlsx / .xls)
 *   mode      – "preview" (default) or "commit"
 *   groupId   – optional: import into an existing group (else a group is created from the sheet title)
 *   groupName – optional override for the new group's name
 *   month, year – payroll month of the sheet (defaults to the sheet name, e.g. "NOV 2026 HO")
 */
async function postHandler(req) {
    try {
        const form = await req.formData();
        const file = form.get('file');
        if (!file || typeof file === 'string') {
            return NextResponse.json({ success: false, error: 'Please choose the salary sheet file' }, { status: 400 });
        }
        const mode = form.get('mode') || 'preview';
        const buffer = Buffer.from(await file.arrayBuffer());

        let parsed;
        try {
            parsed = parseSalarySheet(buffer);
        } catch (e) {
            return NextResponse.json({ success: false, error: `Could not read the sheet: ${e.message}` }, { status: 400 });
        }
        if (parsed.entities.length === 0) {
            return NextResponse.json({ success: false, error: 'No entity blocks / employees found in the sheet' }, { status: 400 });
        }

        const month = Number(form.get('month')) || parsed.month;
        const year = Number(form.get('year')) || parsed.year;
        const groupName = (form.get('groupName') || '').toString().trim() || `${parsed.groupName} Group`;

        const summary = {
            sheetName: parsed.sheetName,
            groupName,
            month,
            year,
            warnings: parsed.warnings,
            entities: parsed.entities.map(e => ({
                name: e.name,
                employees: e.employees.length,
                esicEnabled: e.esicEnabled,
                grossTotal: Math.round(e.employees.reduce((s, x) => s + x.sheet.salary, 0)),
                netTotal: Math.round(e.employees.reduce((s, x) => s + x.sheet.net, 0)),
            })),
            totalEmployees: parsed.entities.reduce((s, e) => s + e.employees.length, 0),
            sample: parsed.entities[0].employees.slice(0, 5).map(x => ({
                empCode: x.empCode, name: x.name, gender: x.gender, state: x.state,
                pfRule: x.pfRule, gross: x.fixed.gross, paidDays: x.month.paidDays,
            })),
        };

        if (mode !== 'commit') {
            return NextResponse.json({ success: true, mode: 'preview', summary });
        }
        if (!month || !year) {
            return NextResponse.json({ success: false, error: 'Please choose the payroll month and year' }, { status: 400 });
        }

        await dbConnect();

        // 1. Group (existing or new)
        const groupId = form.get('groupId');
        let group = groupId ? await GPGroup.findById(groupId) : null;
        if (groupId && (!group || (req.orgId && group.organizationId && group.organizationId.toString() !== req.orgId.toString()))) {
            return NextResponse.json({ success: false, error: 'Group not found' }, { status: 404 });
        }
        if (!group) {
            group = await GPGroup.create({ name: groupName, organizationId: req.orgId || undefined, entities: [] });
        }

        // 2. Entities (matched by name, created if new)
        const entityIdByName = {};
        parsed.entities.forEach(e => {
            let ent = group.entities.find(x => x.name.toLowerCase() === e.name.toLowerCase());
            if (!ent) {
                group.entities.push({ name: e.name, ptState: 'MH', esicEnabled: e.esicEnabled, pfEnabled: true });
                ent = group.entities[group.entities.length - 1];
            }
            entityIdByName[e.name] = ent._id;
        });
        await group.save();

        // 3. Employees (upsert by employee code, in one bulk write)
        const allRows = parsed.entities.flatMap(e => e.employees.map(x => ({ entityName: e.name, x })));
        const existingCodes = new Set(
            (await GPEmployee.find({ group: group._id }, { empCode: 1 }).lean()).map(d => d.empCode)
        );

        await GPEmployee.bulkWrite(allRows.map(({ entityName, x }) => {
            const set = {
                entityId: entityIdByName[entityName],
                name: x.name,
                department: x.department,
                pfRule: x.pfRule,
                pfApplicabilityText: x.pfApplicabilityText,
                esicApplicable: x.esicApplicable,
                fixed: x.fixed,
                active: true,
            };
            // Don't overwrite details HR has filled in by hand (gender, state, UAN, ESIC no.)
            if (x.gender) set.gender = x.gender;
            if (x.state) set.state = x.state;
            if (x.doj) set.doj = x.doj;
            return {
                updateOne: {
                    filter: { group: group._id, empCode: x.empCode },
                    update: { $set: set, $setOnInsert: { group: group._id, empCode: x.empCode } },
                    upsert: true,
                },
            };
        }), { ordered: false });

        const created = allRows.filter(r => !existingCodes.has(r.x.empCode)).length;
        const updated = allRows.length - created;

        // 4. Month inputs (paid days, TDS, advance, incentive + the sheet's own figures)
        const empIdByCode = Object.fromEntries(
            (await GPEmployee.find({ group: group._id }, { empCode: 1 }).lean()).map(d => [d.empCode, d._id])
        );
        await GPMonthInput.bulkWrite(allRows.map(({ x }) => ({
            updateOne: {
                filter: { employee: empIdByCode[x.empCode], month, year },
                update: {
                    $set: {
                        group: group._id, employee: empIdByCode[x.empCode], month, year,
                        daysInMonth: x.month.daysInMonth, paidDays: x.month.paidDays, unpaidDays: x.month.unpaidDays,
                        tds: x.month.tds, advance: x.month.advance, incentive: x.month.incentive,
                        remark: x.month.remark, sheet: x.sheet,
                    },
                },
                upsert: true,
            },
        })), { ordered: false });

        return NextResponse.json({
            success: true,
            mode: 'commit',
            groupId: group._id,
            summary: { ...summary, created, updated },
        });
    } catch (error) {
        console.error('Group payroll import error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export const POST = withHR(postHandler);
