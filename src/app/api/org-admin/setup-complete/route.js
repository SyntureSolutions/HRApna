import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Organization from "@/lib/db/models/Organization";
import Department from "@/lib/db/models/crm/Department/department";
import Branch from "@/lib/db/models/Branch";
import { withAuth } from "@/lib/auth/withAuth";
import { logActivity } from "@/lib/logger";

async function handleSetupComplete(req) {
  try {
    await dbConnect();
    const session = req.session;

    if (session.role !== "org_admin") {
      return NextResponse.json({ message: "Unauthorized. Must be Org Admin." }, { status: 403 });
    }

    const body = await req.json();
    const { profile, departments, branches } = body;

    const organizationId = session.organizationId;
    if (!organizationId) {
      return NextResponse.json({ message: "No organization linked to your account." }, { status: 400 });
    }

    const org = await Organization.findById(organizationId);
    if (!org) {
      return NextResponse.json({ message: "Organization not found." }, { status: 404 });
    }

    // Update Profile
    if (profile) {
      if (profile.companyName) org.companyName = profile.companyName;
      if (profile.address) {
        org.address = {
          ...org.address,
          street: profile.address
        };
      }
    }

    // Bulk insert Departments
    if (departments && Array.isArray(departments)) {
      const newDepartments = departments.map(dep => ({
        organizationId,
        departmentName: dep.name,
        createdBy: session.id,
        updatedBy: session.id,
      }));

      // In a real robust system, you'd check for duplicates or upsert.
      // For MVP, we insert ignoring duplicates (or catch errors safely).
      for (const d of newDepartments) {
        try {
          await Department.create(d);
        } catch (err) {
          // Ignore unique constraint errors
        }
      }
    }

    // Bulk insert Branches
    if (branches && Array.isArray(branches)) {
      const newBranches = branches.map(b => ({
        organizationId,
        branchName: b.name,
        address: b.address || "",
      }));

      for (const b of newBranches) {
        try {
          await Branch.create(b);
        } catch (err) {
          // Ignore unique constraint errors
        }
      }
    }

    // Mark setup as complete
    org.isSetupComplete = true;
    await org.save();

    await logActivity({
      action: "updated",
      entity: "Organization",
      entityId: org._id,
      description: "Organization setup completed successfully.",
      performedBy: {
        userId: session.id,
        name: session.name,
        role: session.role
      },
      req
    });

    return NextResponse.json({ message: "Setup completed successfully", organization: org });
  } catch (error) {
    console.error("Setup complete error:", error);
    return NextResponse.json({ message: "Server error during setup completion" }, { status: 500 });
  }
}

export const POST = withAuth(handleSetupComplete, ["org_admin"]);
