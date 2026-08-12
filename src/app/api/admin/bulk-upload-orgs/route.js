import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Organization from "@/lib/db/models/Organization";
import User from "@/lib/db/models/User";
import { withSuperAdmin } from "@/lib/auth/withAuth";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

async function bulkUploadOrgsHandler(req) {
  try {
    await dbConnect();
    const session = req.session;
    const body = await req.json();

    const { organizations } = body;

    if (!organizations || !Array.isArray(organizations) || organizations.length === 0) {
      return NextResponse.json({ message: "No organization records provided." }, { status: 400 });
    }

    const created = [];
    const errors = [];
    let skipped = 0;

    for (const org of organizations) {
      try {
        if (!org.name || !org.adminEmail) {
          errors.push({ orgName: org.name || "unknown", reason: "Organization Name and Admin Email are required." });
          continue;
        }

        const emailLower = org.adminEmail.toLowerCase().trim();

        // Check for existing org by companyName
        const existingOrg = await Organization.findOne({ companyName: org.name.trim() });
        const existingUser = await User.findOne({ email: emailLower });

        if (existingOrg || existingUser) {
          skipped++;
          errors.push({ orgName: org.name, reason: "Organization or Admin Email already exists." });
          continue;
        }

        // Create the organization using the correct schema
        const newOrg = await Organization.create({
          companyName: org.name.trim(),
          email: emailLower,
          contactPerson: org.adminName || `${org.name.trim()} Admin`,
          mobile: org.phone || "0000000000",
          industry: org.industry || "General",
          address: { street: org.location || "N/A" },
          status: "ACTIVE", // Super Admin bulk upload is automatically active
        });

        // Hash the simple password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("admin123", salt);

        // Create the Org Admin User
        await User.create({
          name: org.adminName || `${org.name} Admin`,
          email: emailLower,
          password: hashedPassword, // Explicitly admin123
          role: "org_admin",
          organization: newOrg._id,
          isActive: true,
        });

        created.push(newOrg);
      } catch (err) {
        errors.push({ orgName: org.name, reason: err.message });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Bulk upload complete. ${created.length} created, ${skipped} skipped.`,
      created: created.length,
      skipped,
      errors
    });
  } catch (err) {
    console.error("[POST /api/admin/bulk-upload-orgs]", err);
    return NextResponse.json({ success: false, message: "Server error: " + err.message }, { status: 500 });
  }
}

export const POST = withSuperAdmin(bulkUploadOrgsHandler);
