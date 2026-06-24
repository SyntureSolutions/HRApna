import mongoose from 'mongoose';

const reimbursementSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  expenseCategory: {
    type: String,
    enum: ['Travel', 'Medical', 'Telecom/Internet', 'Office Supplies', 'Client Meetings', 'Relocation', 'Other'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 1
  },
  expenseDate: {
    type: Date,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  receiptUrl: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Processed'],
    default: 'Pending'
  },
  rejectionReason: {
    type: String
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  },
  processedInMonth: {
    type: Number // the payroll month it was added to
  },
  processedInYear: {
    type: Number // the payroll year it was added to
  }
}, { timestamps: true });

const Reimbursement = mongoose.models.Reimbursement || mongoose.model('Reimbursement', reimbursementSchema);

export default Reimbursement;
