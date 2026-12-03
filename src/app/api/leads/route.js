/**
 * POST /api/leads — public endpoint for landing-page demo requests.
 * Validates input, rejects bots (honeypot) and floods (per-IP limit),
 * stores the lead, then emails the sales inbox (email failure never loses the lead).
 */
import { NextResponse } from "next/server";
import { validateLead } from "@/lib/leads/validate";
import { sendLeadNotification, isLeadEmailConfigured } from "@/lib/email/sendLeadNotification";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map(); // ip -> timestamps (per server instance)

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real users never see or fill this field
  if (body.website) {
    return NextResponse.json({ success: true }, { status: 201 });
  }

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ message: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  const { values, errors } = validateLead(body);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ message: "Please check the highlighted fields.", errors }, { status: 400 });
  }

  const source = String(body.source || "landing").slice(0, 40);

  try {
    // Loaded lazily: the DB module throws at import time when MONGODB_URI is missing,
    // which would otherwise break input validation too.
    const { default: dbConnect } = await import("@/lib/db/connect");
    const { default: Lead } = await import("@/lib/db/models/Lead");
    await dbConnect();
    const lead = await Lead.create({
      ...values,
      source,
      ip,
      userAgent: (req.headers.get("user-agent") || "").slice(0, 300),
    });

    if (isLeadEmailConfigured()) {
      try {
        const result = await sendLeadNotification(lead);
        if (result?.teamNotified) {
          await Lead.updateOne({ _id: lead._id }, { $set: { notified: true } });
        }
      } catch (mailErr) {
        console.error("[leads] Notification email failed:", mailErr.message);
      }
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error("[leads] Failed to save lead:", err);
    return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
