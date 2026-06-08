import mongoose from 'mongoose';

const leaveLedgerSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  leaveTypeCode: { type: String, required: true }, // CL, SL, EL, LWP
  transactionType: { type: String, enum: ['Accrual', 'Debit', 'Encashment', 'Adjustment', 'CarryForward'], required: true },
  days: { type: Number, required: true },
  balanceBefore: { type: Number, required: true },
  balanceAfter: { type: Number, required: true },
  referenceId: { type: mongoose.Schema.Types.ObjectId }, // e.g., Link to LeaveApplication or PayrollRun
  effectiveDate: { type: Date, required: true },
  remarks: String
}, { timestamps: true });

leaveLedgerSchema.index({ employeeId: 1, leaveTypeCode: 1, effectiveDate: -1 });

export default mongoose.models.LeaveLedger || mongoose.model('LeaveLedger', leaveLedgerSchema);
