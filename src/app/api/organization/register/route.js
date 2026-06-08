/**
 * POST /api/organization/register
 *
 * Public endpoint — no auth required.
 * Company submits a registration request.
 * Status defaults to PENDING_APPROVAL.
 * Super Admin reviews and approves/rejects separately.
 */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Organization from "@/lib/db/models/Organization";

export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();

    const { companyName, gst, pan, contactPerson, email, mobile, industry, companySize, website } = body;

    // Validate required fields
    if (!companyName || !contactPerson || !email || !mobile) {
      return NextResponse.json(
        { message: "Company name, contact person, email, and mobile are required." },
        { status: 400 }
      );
    }

    // Check for duplicate registration
    const existing = await Organization.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return NextResponse.json(
        { message: "An organization with this email already exists. Please contact support." },
        { status: 409 }
      );
    }

    const organization = await Organization.create({
      companyName: companyName.trim(),
      gst: gst?.trim() || null,
      pan: pan?.trim() || null,
      contactPerson: contactPerson.trim(),
      email: email.toLowerCase().trim(),
      mobile: mobile.trim(),
      industry: industry || null,
      companySize: companySize || "11-50",
      website: website || null,
      status: "PENDING_APPROVAL",
    });

    return NextResponse.json(
      {
        message:
          "Registration request submitted successfully. You will receive an email once approved.",
        organizationId: organization._id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/organization/register]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

/**
 * GET /api/organization/register
 * Returns the pending registration (for public status check — optional)
 */
export async function GET(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json({ message: "Email is required." }, { status: 400 });
    }

    const org = await Organization.findOne(
      { email: email.toLowerCase() },
      { companyName: 1, status: 1, createdAt: 1 }
    );

    if (!org) {
      return NextResponse.json({ message: "No registration found for this email." }, { status: 404 });
    }

    return NextResponse.json({ status: org.status, companyName: org.companyName, submittedAt: org.createdAt });
  } catch (err) {
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}
