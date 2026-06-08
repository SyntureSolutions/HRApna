/**
 * /api/admin/organizations/[id]
 *
 * Super Admin only.
 *
 * GET   — get single organization details
 * PATCH — approve, reject, activate, deactivate an organization
 *
 * PATCH body:
 * {
 *   action: "approve" | "reject" | "activate" | "deactivate" | "suspend",
 *   rejectionReason?: string   // required when action === "reject"
 * }
 *
 * On "approve":
 *   1. Creates an Org Admin User account with a secure random password
 *   2. Sets org status to ACTIVE
 *   3. Links adminUserId on the org
 *   4. Sends an activation email (uses nodemailer via sendActivationEmail)
 */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Organization from "@/lib/db/models/Organization";
import User from "@/lib/db/models/User";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { withSuperAdmin } from "@/lib/auth/withAuth";
import { logActivity } from "@/lib/logger";

// ─── GET single org ──────────────────────────────────────────────────────────
async function getOrganization(req, { params }) {
  try {
    await dbConnect();
    const { id } = await params;

    const org = await Organization.findById(id)
      .populate("adminUserId", "name email isActive createdAt")
      .populate("reviewedBy", "name email")
      .lean();

    if (!org) {
      return NextResponse.json({ message: "Organization not found." }, { status: 404 });
    }

    return NextResponse.json({ organization: org });
  } catch (err) {
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

// ─── PATCH — approve / reject / change status ────────────────────────────────
async function updateOrganization(req, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    const session = req.session;
    const body = await req.json();
    const { action, rejectionReason } = body;

    const validActions = ["approve", "reject", "activate", "deactivate", "suspend"];
    if (!validActions.includes(action)) {
      return NextResponse.json({ message: "Invalid action. Must be one of: " + validActions.join(", ") }, { status: 400 });
    }

    const org = await Organization.findById(id);
    if (!org) {
      return NextResponse.json({ message: "Organization not found." }, { status: 404 });
    }

    if (action === "reject") {
      if (!rejectionReason) {
        return NextResponse.json({ message: "Rejection reason is required." }, { status: 400 });
      }
      org.status = "REJECTED";
      org.rejectionReason = rejectionReason;
      org.reviewedBy = session.id;
      org.reviewedAt = new Date();
      await org.save();

      return NextResponse.json({ message: "Organization registration rejected.", organization: org });
    }

    if (action === "approve") {
      if (org.status === "ACTIVE") {
        return NextResponse.json({ message: "Organization is already active." }, { status: 400 });
      }

      // 1. Create Org Admin user account
      const activationToken = crypto.randomBytes(32).toString("hex");
      const tokenExpiry = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours

      // Temporary password — user must change on first login via activation link
      const tempPassword = crypto.randomBytes(8).toString("hex");
      const hashedPassword = await bcrypt.hash(tempPassword, 10);

      let adminUser = await User.findOne({ email: org.email });
      if (!adminUser) {
        adminUser = await User.create({
          name: org.contactPerson,
          email: org.email,
          password: hashedPassword,
          role: "org_admin",
          organizationId: org._id,
          isActive: true,
          isActivated: false,
          activationToken,
          activationTokenExpiry: tokenExpiry,
        });
      } else {
        adminUser.activationToken = activationToken;
        adminUser.activationTokenExpiry = tokenExpiry;
        await adminUser.save();
      }

      // 2. Update organization
      org.status = "ACTIVE";
      org.adminUserId = adminUser._id;
      org.reviewedBy = session.id;
      org.reviewedAt = new Date();
      org.rejectionReason = null;
      await org.save();

      // 3. Send activation email (non-blocking)
      try {
        const { sendActivationEmail } = await import("@/lib/email/sendActivationEmail");
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
        const activationUrl = `${appUrl}/activate?token=${activationToken}&type=org_admin`;
        await sendActivationEmail({
          to: org.email,
          name: org.contactPerson,
          companyName: org.companyName,
          activationUrl,
        });
      } catch (emailErr) {
        // Log but don't fail the request
        console.error("[approve] Failed to send activation email:", emailErr.message);
      }

      await logActivity({
        action: "approved",
        entity: "Organization",
        entityId: org._id,
        description: `Organization "${org.companyName}" approved by Super Admin.`,
        performedBy: { userId: session.id, name: "Super Admin", email: "", role: "super_admin" },
        req,
      });

      return NextResponse.json({
        message: `Organization "${org.companyName}" approved. Activation email sent to ${org.email}.`,
        organization: org,
        adminUserId: adminUser._id,
      });
    }

    // activate / deactivate / suspend
    const statusMap = {
      activate: "ACTIVE",
      deactivate: "INACTIVE",
      suspend: "SUSPENDED",
    };

    org.status = statusMap[action];
    org.reviewedBy = session.id;
    org.reviewedAt = new Date();
    await org.save();

    // Also update isActive on linked admin user
    if (org.adminUserId) {
      await User.updateOne(
        { _id: org.adminUserId },
        { $set: { isActive: action === "activate" } }
      );
    }

    return NextResponse.json({
      message: `Organization status updated to ${statusMap[action]}.`,
      organization: org,
    });
  } catch (err) {
    console.error("[PATCH /api/admin/organizations/[id]]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

export const GET = withSuperAdmin(getOrganization);
export const PATCH = withSuperAdmin(updateOrganization);
