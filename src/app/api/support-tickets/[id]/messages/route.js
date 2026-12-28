/**
 * POST /api/support-tickets/[id]/messages
 * Adds a reply to the ticket conversation.
 *
 * Auto status transitions:
 *   - Super Admin replies on an Open ticket        → In Progress
 *   - Requester replies on Awaiting Response       → In Progress
 *   - Requester replies on a Resolved ticket       → Open (reopened)
 * Closed tickets must be reopened before replying.
 */
import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import mongoose from "mongoose";
import dbConnect from "@/lib/db/connect";
import SupportTicket from "@/lib/db/models/SupportTicket";
import { withAuth } from "@/lib/auth/withAuth";
import {
  TICKET_ROLES,
  resolveActor,
  canAccessTicket,
  applyStatus,
  sanitizeAttachments,
  notifySuperAdmins,
  notifyRequester,
} from "@/lib/support/ticketHelpers";

async function addMessage(req, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return NextResponse.json({ message: "Invalid ticket id" }, { status: 400 });

    const ticket = await SupportTicket.findById(id);
    if (!ticket || !canAccessTicket(req, ticket)) {
      return NextResponse.json({ message: "Ticket not found" }, { status: 404 });
    }
    if (ticket.status === "Closed") {
      return NextResponse.json({ message: "This ticket is closed. Reopen it to reply." }, { status: 400 });
    }

    const body = await req.json();
    const message = String(body.message || "").trim();
    if (!message) return NextResponse.json({ message: "Message cannot be empty." }, { status: 400 });
    if (message.length > 10000) return NextResponse.json({ message: "Message is too long." }, { status: 400 });

    const isSuperAdmin = req.session.role === "super_admin";
    const actor = await resolveActor(req.session);

    ticket.messages.push({ sender: actor, message, attachments: sanitizeAttachments(body.attachments) });

    if (isSuperAdmin) {
      if (!ticket.firstResponseAt) ticket.firstResponseAt = new Date();
      if (ticket.status === "Open") applyStatus(ticket, "In Progress", actor);
    } else if (ticket.status === "Awaiting Response") {
      applyStatus(ticket, "In Progress", actor);
    } else if (ticket.status === "Resolved") {
      applyStatus(ticket, "Open", actor);
    }

    ticket.lastActivityAt = new Date();
    await ticket.save();

    const payload = {
      title: `New reply on ${ticket.ticketNumber}`,
      message: `${actor.name}: ${message.slice(0, 120)}${message.length > 120 ? "…" : ""}`,
      emailBody: `${actor.name} replied:\n\n${message}`,
    };
    await (isSuperAdmin ? notifyRequester(ticket, payload) : notifySuperAdmins(ticket, payload));

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    console.error("[SupportTicket] reply error:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export const POST = withAuth(addMessage, { roles: TICKET_ROLES, requireOrg: true });
