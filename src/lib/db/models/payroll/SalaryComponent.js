import mongoose from 'mongoose';

const salaryComponentSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['Earning', 'Deduction'], required: true },
  classification: { 
    type: String, 
    enum: ['Basic', 'Allowance', 'Reimbursement', 'StatutoryDeduction', 'VoluntaryDeduction', 'Other'],
    required: true 
  },
  calculationBasis: { type: String, enum: ['Fixed', 'Formula', 'Slab', 'AttendanceProRata'], required: true },
  formulaString: { type: String }, // e.g., "BASIC * 0.50"
  isTaxable: { type: Boolean, default: true },
  isPFImpact: { type: Boolean, default: false },
  isESICImpact: { type: Boolean, default: false },
  isLWFImpact: { type: Boolean, default: false },
  isFractionsAllowed: { type: Boolean, default: false },
  expenseGLCode: { type: String, required: true },
  liabilityGLCode: { type: String, required: true },
  effectiveFrom: { type: Date, required: true },
  effectiveTo: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.models.SalaryComponent || mongoose.model('SalaryComponent', salaryComponentSchema);
