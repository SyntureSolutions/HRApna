import mongoose from 'mongoose';

const hierarchyNodeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true },
  description: String,
  isActive: { type: Boolean, default: true },
  effectiveFrom: { type: Date, required: true, default: Date.now },
  effectiveTo: { type: Date, default: null }
}, { timestamps: true });

// Multi-Entity Parent Configurations
const companySchema = new mongoose.Schema({
  ...hierarchyNodeSchema.obj,
  legalEntities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LegalEntity' }]
});

const legalEntitySchema = new mongoose.Schema({
  ...hierarchyNodeSchema.obj,
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  tanNo: { type: String, required: true },
  panNo: { type: String, required: true },
  pfCode: String,
  esicCode: String,
  gstin: String,
  registeredAddress: {
    street: String,
    city: String,
    state: String,
    country: String,
    pincode: String
  }
});

const costCenterSchema = new mongoose.Schema({
  ...hierarchyNodeSchema.obj,
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  glSegmentCode: { type: String, required: true } // Mapped for JV posting
});

export const Company = mongoose.models.Company || mongoose.model('Company', companySchema);
export const LegalEntity = mongoose.models.LegalEntity || mongoose.model('LegalEntity', legalEntitySchema);
export const CostCenter = mongoose.models.CostCenter || mongoose.model('CostCenter', costCenterSchema);
