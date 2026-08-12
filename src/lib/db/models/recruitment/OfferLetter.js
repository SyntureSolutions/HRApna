import mongoose from 'mongoose';

const offerLetterSchema = new mongoose.Schema({
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Candidate',
        required: true
    },
    jobTitle: {
        type: String,
        required: true
    },
    department: {
        type: String
    },
    salary: {
        amount: Number, // Total CTC
        currency: { type: String, default: 'INR' },
        frequency: { type: String, default: 'Yearly' },
        breakdown: {
            basic: Number,
            hra: Number,
            travelAllowance: Number,
            otherAllowance: Number,
            pfApplicable: Boolean,
            ptApplicable: Boolean
        }
    },
    preOnboardingRules: {
        workingHours: { type: Number, default: 9 },
        attendanceRequired: { type: Boolean, default: true },
        leaveQuotas: {
            casual: { type: Number, default: 12 },
            sick: { type: Number, default: 12 },
            privilege: { type: Number, default: 0 }
        }
    },
    joiningDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['Draft', 'Sent', 'Accepted', 'Declined', 'Expired'],
        default: 'Draft'
    },
    expiryDate: Date,
    terms: [String],
    documentUrl: String, // Link to generated PDF if any
    content: String, // Markdown or HTML content
    sentBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    signedAt: Date
}, {
    timestamps: true
});

const OfferLetter = mongoose.models.OfferLetter || mongoose.model('OfferLetter', offerLetterSchema);

export default OfferLetter;
