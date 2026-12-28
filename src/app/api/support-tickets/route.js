/**
 * /api/support-tickets
 *
 * Platform support tickets: Org Admin / HR → Super Admin.
 *
 * GET   — super_admin: all orgs (filterable); others: own organization only.
 *         Returns { tickets, stats }.
 * POST  — org_admin / hr / admin raise a new ticket. Ticket number is
 *         generated server-side (TKT-<year>-<seq>).
 */
import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import mongoose from "mongoose";
import dbConnect from "@/lib/db/connect";
import SupportTicket, { SUPPORT_CATEGORIES, SUPPORT_PRIORITIES, SUPPORT_STATUSES } from "@/lib/db/models/SupportTicket";
import Organization from "@/lib/db/models/Organization";
import { withAuth } from "@/lib/auth/withAuth";
import {
  TICKET_ROLES,
  REQUESTER_ROLES,
  resolveActor,
  sanitizeAttachments,
  notifySuperAdmins,
  notifyRequester,
} from "@/lib/support/ticketHelpers";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function listTickets(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const isSuperAdmin = req.session.role === "super_admin";

    const scope = {};
    if (isSuperAdmin) {
      const org = searchParams.get("organization");
      if (org && mongoose.isValidObjectId(org)) scope.organization = new mongoose.Types.ObjectId(org);
    } else {
      if (!mongoose.isValidObjectId(req.orgId)) return NextResponse.json({ tickets: [], stats: {} });
      scope.organization = new mongoose.Types.ObjectId(req.orgId);
    }

    const match = { ...scope };
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const category = searchParams.get("category");
    const search = searchParams.get("search")?.trim();
    if (status && SUPPORT_STATUSES.includes(status)) match.status = status;
    if (priority && SUPPORT_PRIORITIES.includes(priority)) match.priority = priority;
    if (category && SUPPORT_CATEGORIES.includes(category)) match.category = category;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      match.$or = [{ ticketNumber: rx }, { subject: rx }, { organizationName: rx }, { "raisedBy.name": rx }];
    }

    const [tickets, statusCounts] = await Promise.all([
      SupportTicket.aggregate([
        { $match: match },
        { $sort: { lastActivityAt: -1 } },
        { $limit: 500 },
        {
          $project: {
            ticketNumber: 1, organization: 1, organizationName: 1, raisedBy: 1, subject: 1,
            category: 1, priority: 1, status: 1, createdAt: 1, lastActivityAt: 1, resolvedAt: 1,
            messageCount: { $size: "$messages" },
            lastSenderRole: { $arrayElemAt: ["$messages.sender.role", -1] },
          },
        },
      ]),
      SupportTicket.aggregate([{ $match: scope }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    const stats = { total: 0 };
    SUPPORT_STATUSES.forEach((s) => (stats[s] = 0));
    statusCounts.forEach((s) => {
      stats[s._id] = s.count;
      stats.total += s.count;
    });

    return NextResponse.json({ tickets, stats });
  } catch (error) {
    console.error("[SupportTicket] list error:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

async function createTicket(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const subject = String(body.subject || "").trim();
    const description = String(body.description || "").trim();

    if (!subject || !description) {
      return NextResponse.json({ message: "Subject and description are required." }, { status: 400 });
    }
    if (!mongoose.isValidObjectId(req.orgId)) {
      return NextResponse.json({ message: "Your account is not linked to a valid organization." }, { status: 400 });
    }

    const [actor, org] = await Promise.all([
      resolveActor(req.session),
      Organization.findById(req.orgId).select("name").lean(),
    ]);

    const ticket = await SupportTicket.create({
      organization: req.orgId,
      organizationName: org?.name || "Unknown Organization",
      raisedBy: actor,
      subject,
      description,
      category: SUPPORT_CATEGORIES.includes(body.category) ? body.category : "General Query",
      priority: SUPPORT_PRIORITIES.includes(body.priority) ? body.priority : "Medium",
      attachments: sanitizeAttachments(body.attachments),
      history: [{ action: "created", to: "Open", by: actor }],
    });

    await Promise.all([
      notifySuperAdmins(ticket, {
        title: `New Support Ticket ${ticket.ticketNumber}`,
        message: `${actor.name} (${ticket.organizationName}) raised: ${subject}`,
        emailBody: description,
      }),
      notifyRequester(ticket, {
        title: `Ticket ${ticket.ticketNumber} received`,
        message: `Your ticket "${subject}" has been raised. Our team will respond shortly.`,
        emailBody: `We have received your request and generated ticket number ${ticket.ticketNumber}. Please quote this number in any follow-up.\n\n${description}`,
      }),
    ]);

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    console.error("[SupportTicket] create error:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export const GET = withAuth(listTickets, { roles: TICKET_ROLES, requireOrg: true });
export const POST = withAuth(createTicket, { roles: REQUESTER_ROLES, requireOrg: true });
