import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Organization from "@/lib/db/models/Organization";
import { withAuth } from "@/lib/auth/withAuth";

async function getOrgSettings(req) {
  try {
    await dbConnect();
    const session = req.session;
    const organizationId = session.organizationId;

    if (!organizationId) {
      return NextResponse.json({ message: "No organization linked" }, { status: 400 });
    }

    const org = await Organization.findOne({ orgId: organizationId });
    if (!org) {
      return NextResponse.json({ message: "Organization not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, organization: org });
  } catch (error) {
    console.error("Fetch org settings error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

async function updateOrgSettings(req) {
  try {
    await dbConnect();
    const session = req.session;

    if (session.role !== "org_admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    }

    const organizationId = session.organizationId;
    if (!organizationId) {
      return NextResponse.json({ message: "No organization linked" }, { status: 400 });
    }

    const body = await req.json();
    const { companyName, contactPerson, email, phone, website, industry, address, city, state, country, zipCode } = body;

    const org = await Organization.findOne({ orgId: organizationId });
    if (!org) {
      return NextResponse.json({ message: "Organization not found" }, { status: 404 });
    }

    if (companyName) org.name = companyName;
    if (contactPerson) org.contactPerson = contactPerson;
    if (email) org.email = email;
    if (phone) org.phone = phone;
    if (website !== undefined) org.website = website;
    if (industry) org.industry = industry;

    if (address || city || state || country || zipCode) {
      if (!org.address) org.address = {};
      if (address !== undefined) org.address.street = address;
      if (city !== undefined) org.address.city = city;
      if (state !== undefined) org.address.state = state;
      if (country !== undefined) org.address.country = country;
      if (zipCode !== undefined) org.address.zipCode = zipCode;
    }

    await org.save();

    return NextResponse.json({ success: true, message: "Settings updated successfully", organization: org });
  } catch (error) {
    console.error("Update org settings error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

export const GET = withAuth(getOrgSettings);
export const PUT = withAuth(updateOrgSettings, ["org_admin"]);
