import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import dbConnect from "@/lib/db/connect";
import mongoose from "mongoose";

/**
 * GET /api/onboarding/meta
 * Public endpoint: Returns all available organizations and departments/designations
 * Queries the raw collections directly to support all schema variants (name, companyName, orgName).
 */
export async function GET(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("orgId");

    const db = mongoose.connection.db;

    // 1. Fetch ALL organizations from database
    const rawOrgs = await db.collection("organizations").find({}).toArray();

    const organizations = rawOrgs
      .map((o) => {
        const displayName =
          o.name ||
          o.companyName ||
          o.organizationName ||
          o.orgName ||
          o.title ||
          "Organization";
        const displayCode =
          o.code ||
          o.orgId ||
          (typeof displayName === "string" && displayName.length >= 4
            ? displayName.substring(0, 4).toUpperCase()
            : "ORG");
        return {
          id: o._id.toString(),
          name: String(displayName).trim(),
          code: String(displayCode).trim(),
          logo: o.logo || null,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    // 2. Fetch departments
    let deptQuery = {};
    if (orgId && mongoose.Types.ObjectId.isValid(orgId)) {
      deptQuery = {
        $or: [
          { organizationId: new mongoose.Types.ObjectId(orgId) },
          { organizationId: orgId },
          { organization: orgId },
        ],
      };
    }

    const rawDepts = await db
      .collection("departments")
      .find(deptQuery)
      .limit(100)
      .toArray();
    const departments = rawDepts.map((d) => ({
      id: d._id.toString(),
      name: (d.departmentName || d.name || d.title || "General").trim(),
      organizationId: d.organizationId ? d.organizationId.toString() : null,
    }));

    // 3. Fetch designations
    let desigQuery = {};
    if (orgId && mongoose.Types.ObjectId.isValid(orgId)) {
      desigQuery = {
        $or: [
          { organizationId: new mongoose.Types.ObjectId(orgId) },
          { organizationId: orgId },
        ],
      };
    }

    const rawDesigs = await db
      .collection("designations")
      .find(desigQuery)
      .limit(100)
      .toArray();
    const designations = rawDesigs.map((d) => ({
      id: d._id.toString(),
      name: (d.name || d.designationName || d.title || "New Joiner").trim(),
      departmentId: d.departmentId ? d.departmentId.toString() : null,
    }));

    return NextResponse.json({
      success: true,
      organizations,
      departments,
      designations,
      employeeTypes: [
        "Full-Time",
        "Part-Time",
        "Contract",
        "Intern",
        "Probation",
      ],
    });
  } catch (error) {
    console.error("Error fetching onboarding meta:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to load registration metadata",
        details: error?.message,
      },
      { status: 500 }
    );
  }
}
