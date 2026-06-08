import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Branch from "@/lib/db/models/Branch";
import { withAuth } from "@/lib/auth/withAuth";

async function deleteBranch(req, { params }) {
  try {
    await dbConnect();
    const session = req.session;

    if (session.role !== "org_admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    }

    const { id } = params;
    const organizationId = session.organizationId;

    const branch = await Branch.findOneAndDelete({ _id: id, organizationId });
    if (!branch) {
      return NextResponse.json({ message: "Branch not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Branch deleted successfully" });
  } catch (error) {
    console.error("Delete branch error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

export const DELETE = withAuth(deleteBranch, ["org_admin"]);
