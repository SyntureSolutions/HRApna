import mongoose from 'mongoose';

const fieldLocationLogSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true,
    index: true
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    default: null
  },
  // GPS Coordinates
  latitude: {
    type: Number,
    required: true
  },
  longitude: {
    type: Number,
    required: true
  },
  accuracy: {
    type: Number, // Accuracy in meters from GPS chip
    default: null
  },
  // Human-readable address from OpenStreetMap (free, no API key needed)
  locationName: {
    type: String,
    default: 'Fetching address...'
  },
  // Full display address (e.g., "Andheri East, Mumbai, Maharashtra 400093")
  fullAddress: {
    type: String,
    default: ''
  },
  // Google Maps link that HR can click
  googleMapsUrl: {
    type: String,
    default: ''
  },
  // Type of ping: what triggered this location record
  activityType: {
    type: String,
    enum: ['duty_start', 'duty_end', 'checkin', 'periodic_ping', 'visit_start', 'visit_end'],
    default: 'checkin'
  },
  // Client details & meeting discussion (for "Reached Client" and client visits)
  clientName: {
    type: String,
    default: '',
    trim: true
  },
  contactPerson: {
    type: String,
    default: '',
    trim: true
  },
  discussionNotes: {
    type: String,
    default: ''
  },
  // Geo-tagged Image Proof URL (Cloudinary or base64)
  photoUrl: {
    type: String,
    default: ''
  },
  // Optional note from employee
  note: {
    type: String,
    default: '',
    maxlength: 1000
  },
  // Device battery level (helps HR verify device health)
  batteryLevel: {
    type: Number,
    default: null
  },
  // The actual time GPS was captured on device
  recordedAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  // Which date's duty session does this belong to
  dutyDate: {
    type: Date,
    required: true,
    index: true
  }
}, {
  timestamps: true
});

// Compound index for fast HR queries: "Give me all pings for employee X on date Y"
fieldLocationLogSchema.index({ employee: 1, dutyDate: 1 });
fieldLocationLogSchema.index({ employee: 1, recordedAt: 1 });
fieldLocationLogSchema.index({ organizationId: 1, dutyDate: 1 });

export default mongoose.models.FieldLocationLog || mongoose.model('FieldLocationLog', fieldLocationLogSchema);
