import * as XLSX from 'xlsx';

/**
 * Parses the client's multi-entity salary sheet (e.g. "NOV 2026 HO").
 *
 * Layout: one sheet; each entity is a block that starts with a title row (entity name),
 * then a header row ("Sr. No.", "Staff Name", ...), then employee rows.
 * Salary columns (fixed positions in every block):
 *   6 Staff Name, 8 PF Applicability, 9 Gross Salary, 10 No of Days, 11 Paid Days, 12 Unpaid Leave,
 *   13 Basic, 14 PF Salary, 15 Total Basic, 16 HRA, 17 Conveyance, 18 Skill Allowance,
 *   28 ESIC Employer, 29 PF Employer, 31 ESIC, 32 PF, 33 PT, 34 TDS, 35 Advance/Loan,
 *   36 Incentive/Arrears, 37 Total Deduction, 38 Net Pay, 39 Remark
 * Master columns differ by block:
 *   Layout A: 0 Emp Code, 1 DOJ, 2 Reporting/Dept, 3 State, 4 Gender
 *   Layout B: 2 Emp Code, 3 DOJ, 4 Reporting/Dept (no state / gender)
 * Rows after a title "Incentive" are a separate contractor incentive list and are skipped.
 */

const CODE_RE = /^[A-Z]{1,5}\d{2,}$/i;
const SKIP_TITLES = /^(fixed salary|normal salary|benefits|deductions)$/i;

const n = (v) => (typeof v === 'number' ? v : Number(String(v ?? '').replace(/,/g, '')) || 0);
const s = (v) => String(v ?? '').trim();

function excelDate(v) {
    if (typeof v === 'number' && v > 20000 && v < 80000) {
        return new Date(Math.round((v - 25569) * 86400 * 1000));
    }
    const d = v ? new Date(v) : null;
    return d && !isNaN(d) ? d : null;
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** "NOV 2026 HO" -> { month: 11, year: 2026 } */
export function monthFromSheetName(name) {
    const up = String(name || '').toUpperCase();
    const mi = MONTHS.findIndex(m => up.includes(m));
    const y = up.match(/20\d{2}/);
    return { month: mi >= 0 ? mi + 1 : null, year: y ? Number(y[0]) : null };
}

function pfRuleFrom(text, sheetPf) {
    const t = s(text).toLowerCase();
    let rule = 'none';
    if (t.includes('25')) rule = 'cap25000';
    else if (t.includes('15.5') || t.includes('15500')) rule = 'cap15500';
    else if (t.includes('15')) rule = 'cap15000';
    else if (t.includes('actual')) rule = 'actual';
    // Sheet shows no PF deducted for this person although marked applicable -> treat as opted out
    if (rule !== 'none' && n(sheetPf) === 0) rule = 'none';
    return rule;
}

export function parseSalarySheet(buffer) {
    const wb = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = wb.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: '' })
        .map(r => r.slice(0, 41));

    const groupName = s(rows[0]?.find(c => s(c) !== '')) || 'Imported Group';
    const entities = [];
    const warnings = [];
    let current = null;
    let stop = false;
    let autoCode = 0;

    rows.forEach((r, i) => {
        if (stop) return;
        const nonBlank = r.filter(c => s(c) !== '');
        if (nonBlank.length === 0) return;

        // Title row = a single text cell
        if (nonBlank.length === 1 && typeof nonBlank[0] === 'string' && !SKIP_TITLES.test(s(nonBlank[0]))) {
            const title = s(nonBlank[0]);
            if (/^incentive/i.test(title)) { stop = true; return; }
            current = { name: title, employees: [], hasEsic: false };
            entities.push(current);
            return;
        }
        if (!current) return;
        if (/staff name/i.test(r.map(s).join('|'))) return; // header row

        const name = s(r[6]);
        if (!name || typeof r[9] !== 'number') return; // totals / blank rows

        // Detect master-data layout
        let code = '', doj = null, department = '', state = '', gender = '';
        if (CODE_RE.test(s(r[0]))) {
            code = s(r[0]); doj = excelDate(r[1]); department = s(r[2]); state = s(r[3]).toUpperCase(); gender = s(r[4]).toUpperCase();
        } else if (CODE_RE.test(s(r[2]))) {
            code = s(r[2]); doj = excelDate(r[3]); department = s(r[4]);
        } else {
            autoCode++;
            code = `AUTO${String(autoCode).padStart(3, '0')}`;
            warnings.push(`Row ${i + 1}: "${name}" has no employee code – created as ${code}`);
        }
        if (!['M', 'F'].includes(gender)) gender = '';
        if (state.length > 3 || /^\d+$/.test(state)) state = '';

        const sheet = {
            esicEmployer: n(r[28]), pfEmployer: n(r[29]), esic: n(r[31]), pf: n(r[32]), pt: n(r[33]),
            tds: n(r[34]), advance: n(r[35]), incentive: n(r[36]), totalDeduction: n(r[37]), net: n(r[38]),
            salary: n(r[27]),
        };
        if (sheet.esic > 0) current.hasEsic = true;

        const fixedTotalBasic = n(r[15]);
        current.employees.push({
            row: i + 1,
            empCode: code,
            name,
            department,
            state,
            gender,
            doj,
            pfApplicabilityText: s(r[8]),
            pfRule: pfRuleFrom(r[8], sheet.pf),
            // Eligible by wage but sheet deducted no ESIC -> employee is exempt
            esicApplicable: !(fixedTotalBasic <= 21000 && sheet.esic === 0),
            fixed: {
                gross: n(r[9]), basic: n(r[13]), pfSalary: n(r[14]), totalBasic: fixedTotalBasic,
                hra: n(r[16]), conveyance: n(r[17]), skill: n(r[18]),
            },
            month: {
                daysInMonth: n(r[10]) || 30, paidDays: n(r[11]), unpaidDays: n(r[12]),
                tds: sheet.tds, advance: sheet.advance, incentive: sheet.incentive,
                remark: s(r[39]),
            },
            sheet,
        });
    });

    // Entities with no ESIC deducted for anyone are treated as not ESIC-registered
    entities.forEach(e => { e.esicEnabled = e.hasEsic; delete e.hasEsic; });

    const { month, year } = monthFromSheetName(sheetName);
    return {
        sheetName,
        groupName,
        month,
        year,
        entities: entities.filter(e => e.employees.length > 0),
        warnings,
    };
}
