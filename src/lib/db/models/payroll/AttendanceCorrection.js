/**
 * AttendanceCorrection model
 *
 * Tracks employee attendance correction requests and their approval chain.
 * Flow: Employee → Supervisor → HR → Approved/Rejected → Attendance updated
 */
import mongoose from "mongoose";

const attendanceCorrectionSchema = new mongoose.Schema(
  {
    // Employee who submitted the correction
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },

    // Organization (multi-tenancy)
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    // Date for which correction is requested
    attendanceDate: {
      type: Date,
      required: true,
    },

    // Original attendance record (if exists)
    originalAttendanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Attendance",
      default: null,
    },

    // Requested correction details
    requestedIn: {
      type: String, // "HH:MM" format
      default: null,
    },
    requestedOut: {
      type: String,
      default: null,
    },
    requestedStatus: {
      type: String,
      enum: ["Present", "Half Day", "Work From Home", "On Duty", "Late"],
      default: null,
    },

    // Reason for correction
    reason: {
      type: String,
      required: true,
      trim: true,
    },

    // Supporting document (optional)
    supportingDocument: {
      url: String,
      cloudinaryId: String,
    },

    // Approval chain status
    status: {
      type: String,
      enum: [
        "PENDING_SUPERVISOR",  // Waiting for supervisor review
        "PENDING_HR",          // Supervisor approved, waiting for HR
        "APPROVED",            // HR approved, attendance updated
        "REJECTED",            // Rejected at any stage
      ],
      default: "PENDING_SUPERVISOR",
    },

    // Supervisor review
    supervisorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },
    supervisorAction: {
      type: String,
      enum: ["approved", "rejected", null],
      default: null,
    },
    supervisorNote: { type: String, default: null },
    supervisorActionAt: { type: Date, default: null },

    // HR review
    hrId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    hrAction: {
      type: String,
      enum: ["approved", "rejected", null],
      default: null,
    },
    hrNote: { type: String, default: null },
    hrActionAt: { type: Date, default: null },

    // If approved, what was applied
    appliedIn: { type: String, default: null },
    appliedOut: { type: String, default: null },
    appliedStatus: { type: String, default: null },
    appliedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast queries
attendanceCorrectionSchema.index({ employeeId: 1, status: 1 });
attendanceCorrectionSchema.index({ organizationId: 1, status: 1 });
attendanceCorrectionSchema.index({ supervisorId: 1, status: 1 });
attendanceCorrectionSchema.index({ attendanceDate: 1 });

if (mongoose.models.AttendanceCorrection) {
  delete mongoose.models.AttendanceCorrection;
}

export default mongoose.models.AttendanceCorrection ||
  mongoose.model("AttendanceCorrection", attendanceCorrectionSchema);
