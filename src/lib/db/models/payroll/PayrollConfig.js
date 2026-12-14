import mongoose from 'mongoose';

const payrollConfigSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  paymentFrequency: {
    type: String,
    enum: ['Monthly', 'Bi-weekly', 'Weekly'],
    default: 'Monthly'
  },
  paymentDay: {
    type: Number,
    min: 1,
    max: 31,
    default: 1
  },
  pfEnabled: {
    type: Boolean,
    default: true
  },
  pfWageLimit: {
    type: Number,
    default: 15000
  },
  esicEnabled: {
    type: Boolean,
    default: true
  },
  esicWageLimit: {
    type: Number,
    default: 21000
  },
  // ---- PF rule customisation ----
  // capped: PF on min(PF wages, pfWageLimit); actual: PF on full PF wages (no ceiling)
  pfCalcMode: { type: String, enum: ['capped', 'actual'], default: 'capped' },
  pfEmployeeRate: { type: Number, default: 12 },
  pfEmployerRate: { type: Number, default: 12 },
  epsWageLimit: { type: Number, default: 25000 }, // EPS + EDLI wage ceiling (current rule 25,000)
  epsRate: { type: Number, default: 8.33 },
  edliRate: { type: Number, default: 0.5 },
  pfAdminRate: { type: Number, default: 0.5 },
  // ---- ESIC rule customisation ----
  esicEmployeeRate: { type: Number, default: 0.75 },
  esicEmployerRate: { type: Number, default: 3.25 },
  esicIncludeOvertime: { type: Boolean, default: true },
  // ---- Maharashtra Labour Welfare Fund (off unless the company switches it on) ----
  lwfEnabled: { type: Boolean, default: false },
  lwfEmployee: { type: Number, default: 25 },
  lwfEmployer: { type: Number, default: 75 },
  lwfMonths: { type: [Number], default: [6, 12] },
  professionalTaxState: {
    type: String,
    default: 'Maharashtra'
  },
  workingDaysPerMonth: {
    type: Number,
    default: 26
  },
  overtimeRate: {
    type: Number,
    default: 1.5
  },
  leaveEncashmentPolicy: {
    type: String,
    enum: ['Allowed', 'Not Allowed', 'Partial'],
    default: 'Allowed'
  },
  advanceLeaveAllowed: {
    type: Boolean,
    default: false
  },
  advanceLeaveMaxDays: {
    type: Number,
    default: 5
  }
}, {
  timestamps: true
});

export default mongoose.models.PayrollConfig || mongoose.model('PayrollConfig', payrollConfigSchema);