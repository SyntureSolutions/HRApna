/**
 * /api/support-tickets/[id]
 *
 * GET    — full ticket with conversation + history.
 * PATCH  — super_admin: { status?, priority? }
 *          requester org: { status: "Closed" } to close, or { status: "Open" }
 *          to reopen a Resolved/Closed ticket.
 */
import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import mongoose from "mongoose";
import dbConnect from "@/lib/db/connect";
import SupportTicket, { SUPPORT_PRIORITIES, SUPPORT_STATUSES } from "@/lib/db/models/SupportTicket";
import { withAuth } from "@/lib/auth/withAuth";
import {
  TICKET_ROLES,
  resolveActor,
  canAccessTicket,
  applyStatus,
  notifySuperAdmins,
  notifyRequester,
} from "@/lib/support/ticketHelpers";

async function loadTicket(req, params) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return { error: NextResponse.json({ message: "Invalid ticket id" }, { status: 400 }) };
  const ticket = await SupportTicket.findById(id);
  if (!ticket || !canAccessTicket(req, ticket)) {
    return { error: NextResponse.json({ message: "Ticket not found" }, { status: 404 }) };
  }
  return { ticket };
}

async function getTicket(req, { params }) {
  try {
    await dbConnect();
    const { ticket, error } = await loadTicket(req, params);
    if (error) return error;
    return NextResponse.json({ ticket });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

async function updateTicket(req, { params }) {
  try {
    await dbConnect();
    const { ticket, error } = await loadTicket(req, params);
    if (error) return error;

    const body = await req.json();
    const isSuperAdmin = req.session.role === "super_admin";
    const actor = await resolveActor(req.session);
    const prevStatus = ticket.status;
    let changed = false;

    if (body.status !== undefined) {
      if (!SUPPORT_STATUSES.includes(body.status)) {
        return NextResponse.json({ message: "Invalid status" }, { status: 400 });
      }
      if (!isSuperAdmin) {
        const isClose = body.status === "Closed";
        const isReopen = body.status === "Open" && ["Resolved", "Closed"].includes(ticket.status);
        if (!isClose && !isReopen) {
          return NextResponse.json({ message: "You can only close or reopen a ticket." }, { status: 403 });
        }
      }
      changed = applyStatus(ticket, body.status, actor) || changed;
    }

    if (body.priority !== undefined) {
      if (!isSuperAdmin) return NextResponse.json({ message: "Only Super Admin can change priority." }, { status: 403 });
      if (!SUPPORT_PRIORITIES.includes(body.priority)) {
        return NextResponse.json({ message: "Invalid priority" }, { status: 400 });
      }
      if (ticket.priority !== body.priority) {
        ticket.history.push({ action: "priority", from: ticket.priority, to: body.priority, by: actor });
        ticket.priority = body.priority;
        changed = true;
      }
    }

    if (!changed) return NextResponse.json({ ticket });

    ticket.lastActivityAt = new Date();
    await ticket.save();

    if (ticket.status !== prevStatus) {
      const payload = {
        title: `Ticket ${ticket.ticketNumber} is now ${ticket.status}`,
        message: `${actor.name} changed the status of "${ticket.subject}" from ${prevStatus} to ${ticket.status}.`,
        emailBody: `Status changed from ${prevStatus} to ${ticket.status} by ${actor.name}.`,
      };
      await (isSuperAdmin ? notifyRequester(ticket, payload) : notifySuperAdmins(ticket, payload));
    }

    return NextResponse.json({ ticket });
  } catch (error) {
    console.error("[SupportTicket] update error:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export const GET = withAuth(getTicket, { roles: TICKET_ROLES, requireOrg: true });
export const PATCH = withAuth(updateTicket, { roles: TICKET_ROLES, requireOrg: true });
