/**
 * src/lib/email/sendLeadNotification.js
 *
 * Emails the sales inbox when a new demo request arrives from the landing page.
 * Recipients: LEADS_NOTIFY_EMAIL (comma-separated list), falling back to SMTP_USER.
 */
import nodemailer from "nodemailer";

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function isLeadEmailConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendLeadNotification(lead) {
  // LEADS_NOTIFY_EMAIL may hold several comma-separated addresses
  const to = (process.env.LEADS_NOTIFY_EMAIL || process.env.SMTP_USER)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const rows = [
    ["Name", lead.fullName],
    ["Work email", lead.email],
    ["Mobile", `+91 ${lead.phone}`],
    ["Team size", lead.employeeCount],
    ["City", lead.city],
    ["Form", lead.source],
  ]
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px;color:#64748b;font-size:14px">${k}</td><td style="padding:8px 12px;color:#0f172a;font-size:14px;font-weight:600">${escapeHtml(v)}</td></tr>`
    )
    .join("");

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"WorkAxis" <${process.env.SMTP_USER}>`,
    to,
    replyTo: lead.email,
    subject: `New WorkAxis demo request: ${lead.fullName} (${lead.employeeCount} employees)`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto">
        <div style="background:#1A0033;padding:20px 24px;border-radius:12px 12px 0 0">
          <h1 style="color:#fff;margin:0;font-size:18px">New demo request</h1>
        </div>
        <table style="width:100%;border:1px solid #e2e8f0;border-top:0;border-radius:0 0 12px 12px;border-collapse:separate">${rows}</table>
      </div>`,
  });
}
