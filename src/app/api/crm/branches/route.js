import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Branch from "@/lib/db/models/Branch";
import { withAuth } from "@/lib/auth/withAuth";

async function getBranches(req) {
  try {
    await dbConnect();
    const session = req.session;
    const organizationId = session.organizationId;

    if (!organizationId) {
      return NextResponse.json({ message: "No organization linked" }, { status: 400 });
    }

    const branches = await Branch.find({ organizationId }).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: branches });
  } catch (error) {
    console.error("Fetch branches error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

async function createBranch(req) {
  try {
    await dbConnect();
    const session = req.session;

    if (session.role !== "org_admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const { name, address } = body;
    const organizationId = session.organizationId;

    if (!organizationId) {
      return NextResponse.json({ message: "No organization linked" }, { status: 400 });
    }

    if (!name || !name.trim()) {
      return NextResponse.json({ message: "Branch name is required" }, { status: 400 });
    }

    // Check if branch exists
    const existing = await Branch.findOne({ 
      organizationId, 
      branchName: { $regex: new RegExp("^" + name.trim() + "$", "i") } 
    });

    if (existing) {
      return NextResponse.json({ message: "Branch already exists" }, { status: 400 });
    }

    const branch = await Branch.create({
      organizationId,
      branchName: name.trim(),
      address: address || "",
      status: "Active"
    });

    return NextResponse.json({ success: true, message: "Branch created successfully", data: branch });
  } catch (error) {
    console.error("Create branch error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

export const GET = withAuth(getBranches);
export const POST = withAuth(createBranch, ["org_admin"]);
