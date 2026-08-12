import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Organization from "@/lib/db/models/crm/organization/Organization";
import { withAuth } from "@/lib/auth/withAuth";

async function bulkUploadCRMOrgs(req) {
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

        // Check for existing CRM org
        const existingOrg = await Organization.findOne({ name: org.name.trim() });

        if (existingOrg) {
          skipped++;
          errors.push({ orgName: org.name, reason: "CRM Organization already exists." });
          continue;
        }

        // generate orgId
        const lastOrg = await Organization.findOne().sort({ orgId: -1 });
        let newOrgId = "ORG001";
        if (lastOrg?.orgId) {
          const num = parseInt(lastOrg.orgId.replace("ORG", "")) + 1;
          newOrgId = `ORG${String(num).padStart(3, "0")}`;
        }

        // Create the CRM organization
        const newOrg = await Organization.create({
          orgId: newOrgId,
          name: org.name.trim(),
          email: emailLower,
          description: org.industry || "General",
          address: { street: org.location || "N/A" },
          established: org.establishedYear ? new Date(`${org.establishedYear}-01-01`) : new Date(),
          phone: org.phone || "",
          status: "Active",
          createdBy: session.id,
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
    console.error("[POST /api/crm/bulk-upload-orgs]", err);
    return NextResponse.json({ success: false, message: "Server error: " + err.message }, { status: 500 });
  }
}

export const POST = withAuth(bulkUploadCRMOrgs);
