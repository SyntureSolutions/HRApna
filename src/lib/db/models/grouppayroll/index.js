import mongoose from 'mongoose';

/**
 * Group Payroll (Import) models.
 * Kept in their own collections (gp_*) so they never mix with the main HRMS
 * Employee / Payslip / PayrollRun data.
 */

const { Schema } = mongoose;

// ---------- Group with its entities (hierarchy: Group -> Entities -> Employees) ----------
const entitySchema = new Schema({
    name: { type: String, required: true },
    ptState: { type: String, default: 'MH' },          // PT_STATES code
    pfEnabled: { type: Boolean, default: true },
    esicEnabled: { type: Boolean, default: true },
    pfCode: { type: String, default: '' },            // establishment codes (optional)
    esicCode: { type: String, default: '' },
});

const groupSchema = new Schema({
    name: { type: String, required: true },
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization' }, // creator's org (for access)
    entities: [entitySchema],
}, { timestamps: true });

// ---------- Employee master + fixed salary structure ----------
const employeeSchema = new Schema({
    group: { type: Schema.Types.ObjectId, ref: 'GPGroup', required: true, index: true },
    entityId: { type: Schema.Types.ObjectId, required: true, index: true },
    empCode: { type: String, required: true },
    name: { type: String, required: true },
    gender: { type: String, default: '' },              // M / F / ''
    state: { type: String, default: '' },               // MH, DL, ... (where the employee works)
    ptState: { type: String, default: '' },             // PT override: '' = follow entity setting, else MH / KA / ... / NONE
    department: { type: String, default: '' },
    doj: Date,
    uan: { type: String, default: '' },
    esicNumber: { type: String, default: '' },
    pfRule: { type: String, enum: ['cap25000', 'cap15500', 'cap15000', 'actual', 'none'], default: 'none' },
    pfApplicabilityText: { type: String, default: '' },
    esicApplicable: { type: Boolean, default: true },
    fixed: {
        gross: { type: Number, default: 0 },
        basic: { type: Number, default: 0 },
        pfSalary: { type: Number, default: 0 },
        totalBasic: { type: Number, default: 0 },
        hra: { type: Number, default: 0 },
        conveyance: { type: Number, default: 0 },
        skill: { type: Number, default: 0 },
    },
    active: { type: Boolean, default: true },
}, { timestamps: true });
employeeSchema.index({ group: 1, empCode: 1 }, { unique: true });

// ---------- Monthly inputs (attendance + one-off amounts) and the sheet's own figures ----------
const monthInputSchema = new Schema({
    group: { type: Schema.Types.ObjectId, ref: 'GPGroup', required: true, index: true },
    employee: { type: Schema.Types.ObjectId, ref: 'GPEmployee', required: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    daysInMonth: { type: Number, default: 30 },
    paidDays: { type: Number, default: 30 },
    unpaidDays: { type: Number, default: 0 },
    tds: { type: Number, default: 0 },
    advance: { type: Number, default: 0 },
    incentive: { type: Number, default: 0 },
    remark: { type: String, default: '' },
    sheet: { type: Schema.Types.Mixed, default: {} },   // figures from the imported sheet (for comparison)
}, { timestamps: true });
monthInputSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });

// ---------- Payroll run + payslips ----------
const runSchema = new Schema({
    group: { type: Schema.Types.ObjectId, ref: 'GPGroup', required: true, index: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    status: { type: String, enum: ['Processed', 'Locked'], default: 'Processed' },
    totals: { type: Schema.Types.Mixed, default: {} },
    processedAt: Date,
}, { timestamps: true });
runSchema.index({ group: 1, month: 1, year: 1 }, { unique: true });

const payslipSchema = new Schema({
    run: { type: Schema.Types.ObjectId, ref: 'GPRun', required: true, index: true },
    group: { type: Schema.Types.ObjectId, ref: 'GPGroup', required: true },
    entityId: { type: Schema.Types.ObjectId, required: true, index: true },
    entityName: String,
    employee: { type: Schema.Types.ObjectId, ref: 'GPEmployee', required: true },
    empCode: String,
    name: String,
    gender: String,
    state: String,
    department: String,
    uan: String,
    esicNumber: String,
    month: Number,
    year: Number,
    pfRule: String,
    fixed: Schema.Types.Mixed,
    calc: Schema.Types.Mixed,       // full engine output (earned components, PF, ESIC, PT, net ...)
    sheetNet: Number,
    difference: Number,             // calc.net - sheetNet
}, { timestamps: true });

export const GPGroup = mongoose.models.GPGroup || mongoose.model('GPGroup', groupSchema, 'gp_groups');
export const GPEmployee = mongoose.models.GPEmployee || mongoose.model('GPEmployee', employeeSchema, 'gp_employees');
export const GPMonthInput = mongoose.models.GPMonthInput || mongoose.model('GPMonthInput', monthInputSchema, 'gp_month_inputs');
export const GPRun = mongoose.models.GPRun || mongoose.model('GPRun', runSchema, 'gp_runs');
export const GPPayslip = mongoose.models.GPPayslip || mongoose.model('GPPayslip', payslipSchema, 'gp_payslips');
