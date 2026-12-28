import mongoose from "mongoose";
import { getNextSequence } from "./Counter";

/**
 * Platform support tickets — raised by an organization's Org Admin / HR
 * and handled by the Super Admin (unlike HelpdeskTicket, which is
 * employee → HR inside one organization).
 */

import { SUPPORT_CATEGORIES, SUPPORT_PRIORITIES, SUPPORT_STATUSES } from "@/lib/support/constants";

export { SUPPORT_CATEGORIES, SUPPORT_PRIORITIES, SUPPORT_STATUSES };

const attachmentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    name: String,
    type: String,
    size: Number,
  },
  { _id: false }
);

const actorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId },
    name: String,
    email: String,
    role: String,
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    sender: actorSchema,
    message: { type: String, required: true },
    attachments: [attachmentSchema],
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const historySchema = new mongoose.Schema(
  {
    action: String, // "created" | "status" | "priority"
    from: String,
    to: String,
    by: actorSchema,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const supportTicketSchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, unique: true },
    organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    organizationName: String, // snapshot so the list renders without populate
    raisedBy: { type: actorSchema, required: true },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 10000 },
    category: { type: String, enum: SUPPORT_CATEGORIES, default: "General Query" },
    priority: { type: String, enum: SUPPORT_PRIORITIES, default: "Medium" },
    status: { type: String, enum: SUPPORT_STATUSES, default: "Open", index: true },
    attachments: [attachmentSchema],
    messages: [messageSchema],
    history: [historySchema],
    firstResponseAt: Date,
    resolvedAt: Date,
    closedAt: Date,
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

supportTicketSchema.index({ status: 1, lastActivityAt: -1 });

// Ticket number: TKT-<year>-<5-digit sequence>, sequence resets every year.
supportTicketSchema.pre("validate", async function () {
  if (this.ticketNumber) return;
  const year = new Date().getFullYear();
  const seq = await getNextSequence(`support-ticket-${year}`);
  this.ticketNumber = `TKT-${year}-${String(seq).padStart(5, "0")}`;
});

export default mongoose.models.SupportTicket ||
  mongoose.model("SupportTicket", supportTicketSchema);
