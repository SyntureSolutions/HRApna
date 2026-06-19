import mongoose from 'mongoose';

const taxDocumentSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  financialYear: {
    type: String, // e.g., '2024-25', '2025-26'
    required: true
  },
  documentType: {
    type: String,
    enum: ['Form16', 'Form16A', 'Other'],
    default: 'Form16'
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileName: {
    type: String
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

// Avoid multiple Form 16s for the same FY for the same employee
taxDocumentSchema.index({ employee: 1, financialYear: 1, documentType: 1 }, { unique: true });

const TaxDocument = mongoose.models.TaxDocument || mongoose.model('TaxDocument', taxDocumentSchema);

export default TaxDocument;
