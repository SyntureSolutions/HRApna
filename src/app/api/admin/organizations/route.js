/**
 * /api/admin/organizations
 *
 * Super Admin only — manage all tenant organizations.
 *
 * GET    /api/admin/organizations         — list all orgs (filterable)
 * PATCH  /api/admin/organizations/[id]   — approve / reject / deactivate
 */
import { NextResponse } from "next/server";
export const dynamic = 'force-dynamic';
import dbConnect from "@/lib/db/connect";
import Organization from "@/lib/db/models/Organization";
import User from "@/lib/db/models/User";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { withSuperAdmin } from "@/lib/auth/withAuth";
import { logActivity } from "@/lib/logger";

// GET — list all organizations
async function listOrganizations(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");       // e.g. PENDING_APPROVAL
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const skip = (page - 1) * limit;

    const filter = {};
    if (status) filter.status = status;

    const [orgs, total] = await Promise.all([
      Organization.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("adminUserId", "name email isActive")
        .lean(),
      Organization.countDocuments(filter),
    ]);

    return NextResponse.json({
      organizations: orgs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("[GET /api/admin/organizations]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

export const GET = withSuperAdmin(listOrganizations);
