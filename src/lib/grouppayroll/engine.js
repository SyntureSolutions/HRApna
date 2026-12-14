/**
 * Group Payroll (Import) – calculation engine.
 * Pure functions, no database access. Rules reproduce the client's salary sheet:
 *
 *  Earned amount  = fixed monthly amount × paid days ÷ days in month
 *  PF             = 12% of earned "Total Basic", capped per employee (25,000 / 15,500), or none
 *  EPS / EDLI     = 8.33% / 0.5% of min(PF wages, 25,000); employer EPF = employer PF − EPS
 *  ESIC           = 0.75% (employee, rounded to nearest rupee) / 3.25% (employer, rounded up) of earned Total Basic,
 *                   only if fixed Total Basic ≤ 21,000 and ESIC is on for the entity + employee
 *  PT             = state slabs (state chosen per entity); Maharashtra women ≤ 25,000 exempt
 *  Net            = earned salary + incentive − (PF + ESIC + PT + TDS + advance)
 */

export const PF_RULES = {
    cap25000: { label: 'PF – capped at ₹25,000', cap: 25000 },
    cap15500: { label: 'PF – capped at ₹15,500', cap: 15500 },
    cap15000: { label: 'PF – capped at ₹15,000', cap: 15000 },
    actual: { label: 'PF – on actual basic (no cap)', cap: Infinity },
    none: { label: 'No PF', cap: 0 },
};

export const ESIC_LIMIT = 21000;
// EPS (pension) and EDLI wage ceiling – current rule ₹25,000 (verified against the Oct-2026 PF sheet)
export const EPS_CEILING = 25000;

// PT states available per entity. 'EMPLOYEE_STATE' uses each employee's own state.
export const PT_STATES = [
    { code: 'MH', name: 'Maharashtra' },
    { code: 'KA', name: 'Karnataka' },
    { code: 'GJ', name: 'Gujarat' },
    { code: 'WB', name: 'West Bengal' },
    { code: 'TS', name: 'Telangana' },
    { code: 'MP', name: 'Madhya Pradesh' },
    { code: 'AS', name: 'Assam' },
    { code: 'EMPLOYEE_STATE', name: "Employee's own state" },
    { code: 'NONE', name: 'No PT' },
];

const STATE_ALIASES = {
    MH: 'MH', MAHARASHTRA: 'MH', KA: 'KA', KARNATAKA: 'KA', GJ: 'GJ', GUJARAT: 'GJ',
    WB: 'WB', 'WEST BENGAL': 'WB', TS: 'TS', TELANGANA: 'TS', MP: 'MP', 'MADHYA PRADESH': 'MP', AS: 'AS', ASSAM: 'AS',
};

/** Monthly PT slab table: [upTo (inclusive), amount]. Returns { amount, slab } */
export function calculatePT(stateCode, gender, salary, month) {
    const state = STATE_ALIASES[String(stateCode || '').trim().toUpperCase()] || null;
    const female = String(gender || '').trim().toUpperCase().startsWith('F');
    const feb = Number(month) === 2;
    const s = Math.round(salary || 0);

    switch (state) {
        case 'MH': {
            if (female) {
                if (s <= 25000) return { amount: 0, slab: 'Women up to 25,000' };
                return { amount: feb ? 300 : 200, slab: 'Women above 25,000' };
            }
            if (s <= 7500) return { amount: 0, slab: 'Up to 7,500' };
            if (s <= 10000) return { amount: 175, slab: '7,501 – 10,000' };
            return { amount: feb ? 300 : 200, slab: 'Above 10,000' };
        }
        case 'KA':
            return s >= 25000 ? { amount: 200, slab: '25,000 and above' } : { amount: 0, slab: 'Below 25,000' };
        case 'GJ':
            return s >= 12000 ? { amount: 200, slab: '12,000 and above' } : { amount: 0, slab: 'Below 12,000' };
        case 'WB':
            if (s <= 10000) return { amount: 0, slab: 'Up to 10,000' };
            if (s <= 15000) return { amount: 110, slab: '10,001 – 15,000' };
            if (s <= 25000) return { amount: 130, slab: '15,001 – 25,000' };
            if (s <= 40000) return { amount: 150, slab: '25,001 – 40,000' };
            return { amount: 200, slab: 'Above 40,000' };
        case 'TS':
            if (s <= 15000) return { amount: 0, slab: 'Up to 15,000' };
            if (s <= 20000) return { amount: 150, slab: '15,001 – 20,000' };
            return { amount: 200, slab: 'Above 20,000' };
        case 'MP':
            if (s <= 18750) return { amount: 0, slab: 'Up to 18,750' };
            if (s <= 25000) return { amount: 125, slab: '18,751 – 25,000' };
            if (s <= 33333) return { amount: 167, slab: '25,001 – 33,333' };
            return { amount: 208, slab: 'Above 33,333' };
        case 'AS':
            if (s <= 15000) return { amount: 0, slab: 'Up to 15,000' };
            if (s <= 25000) return { amount: 180, slab: '15,001 – 25,000' };
            return { amount: 208, slab: 'Above 25,000' };
        default:
            return { amount: 0, slab: 'No PT in this state' };
    }
}

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const n = (v) => Number(v) || 0;

/**
 * Calculate one employee's payslip.
 * @param emp    GroupEmployee (fixed salary + rules)
 * @param input  month input { daysInMonth, paidDays, tds, advance, incentive }
 * @param entity entity settings { ptState, esicEnabled, pfEnabled }
 * @param month  1–12
 */
export function calculatePayslip(emp, input, entity, month) {
    const fixed = emp.fixed || {};
    const days = n(input.daysInMonth) || 30;
    const paidDays = Math.min(days, Math.max(0, n(input.paidDays)));
    const factor = days > 0 ? paidDays / days : 0;

    const earned = {
        basic: r2(n(fixed.basic) * factor),
        pfSalary: r2(n(fixed.pfSalary) * factor),
        totalBasic: r2(n(fixed.totalBasic) * factor),
        hra: r2(n(fixed.hra) * factor),
        conveyance: r2(n(fixed.conveyance) * factor),
        skill: r2(n(fixed.skill) * factor),
    };
    const earnedGross = r2(n(fixed.gross) * factor);

    // PF
    const rule = PF_RULES[emp.pfRule] || PF_RULES.none;
    const pfOn = entity?.pfEnabled !== false && emp.pfRule !== 'none';
    const pfWages = pfOn ? Math.round(Math.min(earned.totalBasic, rule.cap)) : 0;
    const pf = pfOn ? Math.round(pfWages * 0.12) : 0;
    const pfEmployer = pf;
    const epsWages = Math.min(pfWages, EPS_CEILING);
    const eps = pfOn ? Math.min(pfEmployer, Math.round(epsWages * 0.0833)) : 0;
    const epfEmployerDiff = pfEmployer - eps;

    // ESIC (eligibility on fixed Total Basic, contribution on earned)
    const esicOn = entity?.esicEnabled !== false && emp.esicApplicable !== false && n(fixed.totalBasic) <= ESIC_LIMIT;
    const esicWages = esicOn ? Math.round(earned.totalBasic) : 0;
    // Employee ESIC: normal rounding (87.1875 → 87, 87.5 → 88), as used by the client
    const esic = esicOn ? Math.round(earned.totalBasic * 0.0075) : 0;
    const esicEmployer = esicOn ? Math.ceil(earned.totalBasic * 0.0325) : 0;

    // PT
    // Order: employee's own PT setting → entity setting ("Employee's own state" uses the State column) → MH
    let ptState = emp.ptState || entity?.ptState || 'MH';
    if (ptState === 'EMPLOYEE_STATE') ptState = emp.state || '';
    let ptRes;
    if (ptState === 'NONE') ptRes = { amount: 0, slab: 'No PT' };
    else if (!ptState) ptRes = { amount: 0, slab: 'State not set – no PT' };
    else ptRes = calculatePT(ptState, emp.gender, earnedGross, month);

    const tds = Math.round(n(input.tds));
    const advance = Math.round(n(input.advance));
    const incentive = Math.round(n(input.incentive));

    const totalDeductions = pf + esic + ptRes.amount + tds + advance;
    const net = Math.round(earnedGross + incentive - totalDeductions);

    return {
        daysInMonth: days,
        paidDays,
        unpaidDays: r2(days - paidDays),
        earned,
        earnedGross: Math.round(earnedGross),
        incentive,
        pfWages, epsWages, pf, pfEmployer, eps, epfEmployerDiff,
        esicWages, esic, esicEmployer,
        pt: ptRes.amount, ptSlab: ptRes.slab, ptState: String(ptState || '').toUpperCase(),
        tds, advance,
        totalDeductions,
        net,
    };
}
