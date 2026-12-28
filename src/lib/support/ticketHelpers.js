/**
 * Shared helpers for the Super Admin support-ticket module
 * (/api/support-tickets/*).
 */
import User from "@/lib/db/models/User";
import Employee from "@/lib/db/models/payroll/Employee";
import Notification from "@/lib/db/models/notifications/NotificationConfig";
import { sendEmail } from "@/lib/email/service";

export const TICKET_ROLES = ["super_admin", "org_admin", "hr", "admin"];
export const REQUESTER_ROLES = ["org_admin", "hr", "admin"];

export const ROLE_LABELS = {
  super_admin: "Super Admin",
  org_admin: "Org Admin",
  hr: "HR Manager",
  admin: "Admin",
};

/** Builds the { userId, name, email, role } snapshot stored on tickets/messages. */
export async function resolveActor(session) {
  let name = null;
  let email = session.email || null;

  const user = await User.findById(session.id).select("name email").lean().catch(() => null);
  if (user) {
    name = user.name;
    email = email || user.email;
  } else {
    const emp = await Employee.findById(session.employeeRecordId || session.id)
      .select("personalDetails.firstName personalDetails.lastName personalDetails.email")
      .lean()
      .catch(() => null);
    if (emp) {
      name = `${emp.personalDetails?.firstName || ""} ${emp.personalDetails?.lastName || ""}`.trim();
      email = email || emp.personalDetails?.email;
    }
  }

  return {
    userId: session.id,
    name: name || ROLE_LABELS[session.role] || "User",
    email,
    role: session.role,
  };
}

export function canAccessTicket(req, ticket) {
  if (req.session.role === "super_admin") return true;
  return String(ticket.organization) === String(req.orgId);
}

/** Applies a status change, keeping resolvedAt / closedAt in sync. Returns true if changed. */
export function applyStatus(ticket, status, actor) {
  if (ticket.status === status) return false;
  ticket.history.push({ action: "status", from: ticket.status, to: status, by: actor });
  ticket.status = status;
  if (status === "Resolved") ticket.resolvedAt = new Date();
  if (status === "Closed") ticket.closedAt = new Date();
  if (status === "Open" || status === "In Progress") {
    ticket.resolvedAt = undefined;
    ticket.closedAt = undefined;
  }
  return true;
}

/**
 * Validates client-supplied attachment metadata (files are uploaded first via
 * /api/support-tickets/upload, which returns these objects).
 */
export function sanitizeAttachments(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((a) => a && typeof a.url === "string" && a.url.startsWith("https://"))
    .slice(0, 5)
    .map((a) => ({
      url: a.url,
      name: String(a.name || "attachment").slice(0, 200),
      type: String(a.type || "").slice(0, 100),
      size: Number(a.size) || 0,
    }));
}

const escapeHtml = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function ticketLink(ticket) {
  const base = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://hrapna.com";
  return `${base}/support-tickets/${ticket._id}`;
}

function emailHtml(ticket, heading, body) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
      <div style="background:#2B0B57;color:#fff;padding:16px 24px;font-size:18px;font-weight:bold">HR Apna Support</div>
      <div style="padding:24px;color:#0f172a">
        <h2 style="margin:0 0 8px">${escapeHtml(heading)}</h2>
        <p style="margin:0 0 16px;color:#475569">Ticket <b>${escapeHtml(ticket.ticketNumber)}</b> · ${escapeHtml(ticket.organizationName || "")}</p>
        <p style="margin:0 0 4px"><b>Subject:</b> ${escapeHtml(ticket.subject)}</p>
        <p style="margin:0 0 4px"><b>Priority:</b> ${escapeHtml(ticket.priority)} &nbsp; <b>Status:</b> ${escapeHtml(ticket.status)}</p>
        <div style="margin:16px 0;padding:12px 16px;background:#f8fafc;border-radius:8px;white-space:pre-wrap">${escapeHtml(body)}</div>
        <a href="${ticketLink(ticket)}" style="display:inline-block;background:#7F00FF;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">View Ticket</a>
      </div>
    </div>`;
}

/** Fire-and-forget so a slow SMTP server never delays the API response. */
function sendTicketEmail(ticket, to, title, body) {
  if (!to.length) return;
  sendEmail({ to: to.join(","), subject: `[${ticket.ticketNumber}] ${title}`, html: emailHtml(ticket, title, body) })
    .then((r) => console.log(`[SupportTicket] email "${title}" → ${to.join(",")}: ${r.success ? "sent" : "FAILED " + r.error}`));
}

/** Notify every active super admin (in-app + email). Never throws. */
export async function notifySuperAdmins(ticket, { title, message, emailBody }) {
  try {
    const admins = await User.find({ role: "super_admin", isActive: { $ne: false } }).select("_id email").lean();
    if (!admins.length) return;

    await Notification.insertMany(
      admins.map((a) => ({
        type: "support-ticket",
        title,
        message,
        priority: ["High", "Critical"].includes(ticket.priority) ? "high" : "medium",
        organization: ticket.organization,
        recipient: a._id,
        details: { ticketId: ticket._id, ticketNumber: ticket.ticketNumber, link: `/support-tickets/${ticket._id}` },
      }))
    );

    // SUPPORT_NOTIFY_EMAIL (comma-separated) overrides the super admin accounts' own addresses
    const emails = process.env.SUPPORT_NOTIFY_EMAIL
      ? process.env.SUPPORT_NOTIFY_EMAIL.split(",").map((e) => e.trim())
      : admins.map((a) => a.email);
    sendTicketEmail(ticket, emails.filter(Boolean), title, emailBody);
  } catch (err) {
    console.error("[SupportTicket] notifySuperAdmins failed:", err);
  }
}

/** Notify the person who raised the ticket (in-app + email). Never throws. */
export async function notifyRequester(ticket, { title, message, emailBody }) {
  try {
    await Notification.create({
      type: "support-ticket",
      title,
      message,
      priority: "medium",
      organization: ticket.organization,
      recipient: ticket.raisedBy.userId,
      details: { ticketId: ticket._id, ticketNumber: ticket.ticketNumber, link: `/support-tickets/${ticket._id}` },
    });

    sendTicketEmail(ticket, [ticket.raisedBy.email].filter(Boolean), title, emailBody);
  } catch (err) {
    console.error("[SupportTicket] notifyRequester failed:", err);
  }
}
