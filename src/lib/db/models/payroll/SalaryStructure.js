import mongoose from 'mongoose';

const assignedComponentSchema = new mongoose.Schema({
  componentId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalaryComponent', required: true },
  componentCode: { type: String, required: true },
  amountType: { type: String, enum: ['Fixed', 'Calculated'], default: 'Calculated' },
  assignedAmount: { type: Number, required: true, default: 0 }, // For fixed or target
  effectiveFrom: { type: Date, required: true },
  effectiveTo: Date
}, { _id: false });

const salaryStructureSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, unique: true },
  monthlyCTC: { type: Number, required: true },
  components: [assignedComponentSchema],
  effectiveFrom: { type: Date, required: true, default: Date.now },
  status: { type: String, enum: ['Active', 'InReview', 'Superseded'], default: 'Active' },
  revisedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

export default mongoose.models.SalaryStructure || mongoose.model('SalaryStructure', salaryStructureSchema);
