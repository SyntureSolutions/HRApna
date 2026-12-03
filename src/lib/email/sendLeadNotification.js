/**
 * src/lib/email/sendLeadNotification.js
 *
 * Sends two emails when a new demo request arrives from the landing page:
 * 1. Sales team alert to every address in LEADS_NOTIFY_EMAIL (comma-separated, falling back to SMTP_USER).
 * 2. Confirmation email back to the visitor (lead.email).
 */
import nodemailer from "nodemailer";

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function isLeadEmailConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

export function getLeadNotifyRecipients() {
  return (process.env.LEADS_NOTIFY_EMAIL || process.env.SMTP_USER || "")
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

function buildDetailsTable(lead, includeSource = true) {
  const fields = [
    ["Name", lead.fullName],
    ["Work email", lead.email],
    ["Mobile", `+91 ${lead.phone}`],
    ["Team size", lead.employeeCount],
    ["City", lead.city],
  ];
  if (includeSource) fields.push(["Form", lead.source]);

  const rows = fields
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px;color:#64748b;font-size:14px">${k}</td><td style="padding:8px 12px;color:#0f172a;font-size:14px;font-weight:600">${escapeHtml(v)}</td></tr>`
    )
    .join("");

  return `<table style="width:100%;border:1px solid #e2e8f0;border-radius:10px;border-collapse:separate;background:#fff">${rows}</table>`;
}

export async function sendLeadNotification(lead) {
  const transporter = createTransporter();
  const from = process.env.SMTP_FROM || `"WorkAxis" <${process.env.SMTP_USER}>`;
  const recipients = getLeadNotifyRecipients();
  const firstName = escapeHtml(String(lead.fullName || "there").split(" ")[0]);

  const teamPromise = recipients.length
    ? transporter.sendMail({
        from,
        to: recipients,
        replyTo: lead.email,
        subject: `New WorkAxis demo request: ${lead.fullName} (${lead.employeeCount} employees)`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto">
            <div style="background:#1A0033;padding:20px 24px;border-radius:12px 12px 0 0">
              <h1 style="color:#fff;margin:0;font-size:18px">New demo request</h1>
            </div>
            <div style="padding:16px;border:1px solid #e2e8f0;border-top:0;border-radius:0 0 12px 12px;background:#f8fafc">
              ${buildDetailsTable(lead, true)}
            </div>
          </div>`,
      })
    : Promise.reject(new Error("No lead notification recipients configured."));

  const confirmationPromise = lead.email
    ? transporter.sendMail({
        from,
        to: lead.email,
        subject: "We received your WorkAxis demo request",
        html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
            <div style="background:#1A0033;padding:22px 24px;border-radius:12px 12px 0 0">
              <h1 style="color:#fff;margin:0;font-size:20px">WorkAxis by Synture Solutions</h1>
            </div>
            <div style="padding:24px;border:1px solid #e2e8f0;border-top:0;border-radius:0 0 12px 12px;background:#ffffff">
              <p style="margin:0 0 12px;font-size:15px">Hi ${firstName},</p>
              <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569">
                Thank you for requesting a demo of <strong>WorkAxis HRMS</strong>. Our team has received your details and will contact you shortly to schedule a personalised walkthrough.
              </p>
              <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.05em">
                Your submitted details
              </p>
              ${buildDetailsTable(lead, false)}
              <p style="margin:18px 0 0;font-size:13px;color:#64748b;line-height:1.5">
                If you did not submit this request, you can safely ignore this email.
              </p>
            </div>
          </div>`,
      })
    : Promise.resolve(null);

  const [teamResult, confirmResult] = await Promise.allSettled([teamPromise, confirmationPromise]);

  if (teamResult.status === "rejected") {
    console.error("[leads] Team notification email failed:", teamResult.reason?.message || teamResult.reason);
  } else {
    console.log("[leads] Team notification sent to:", recipients.join(", "));
  }

  if (confirmResult.status === "rejected") {
    console.error("[leads] Visitor confirmation email failed:", confirmResult.reason?.message || confirmResult.reason);
  } else if (lead.email) {
    console.log("[leads] Confirmation email sent to visitor:", lead.email);
  }

  if (teamResult.status === "rejected" && confirmResult.status === "rejected") {
    throw teamResult.reason;
  }

  return {
    teamNotified: teamResult.status === "fulfilled",
    visitorConfirmed: confirmResult.status === "fulfilled",
    recipients,
  };
}
