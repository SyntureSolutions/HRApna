/**
 * POST /api/support-tickets/upload
 * Uploads a single support-ticket attachment to Cloudinary and returns
 * { url, name, type, size } to be sent along with a ticket or reply.
 */
import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import cloudinary from "@/lib/cloudinary";
import { withAuth } from "@/lib/auth/withAuth";
import { TICKET_ROLES } from "@/lib/support/ticketHelpers";

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = /\.(png|jpe?g|gif|webp|pdf|docx?|xlsx?|csv|txt)$/i;

async function upload(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || file.size === 0) {
      return NextResponse.json({ message: "No file provided" }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ message: "File exceeds 10MB limit" }, { status: 400 });
    }
    if (!ALLOWED.test(file.name || "")) {
      return NextResponse.json({ message: "Allowed types: images, PDF, Word, Excel, CSV, TXT" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const isImage = /^image\//.test(file.type);

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "hrms/support_tickets",
          resource_type: isImage ? "image" : "raw",
          public_id: `ticket_${Date.now()}_${Math.random().toString(36).substring(2, 7)}${isImage ? "" : "_" + file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`,
        },
        (error, res) => (error ? reject(error) : resolve(res))
      );
      stream.end(buffer);
    });

    return NextResponse.json({
      url: result.secure_url,
      name: file.name,
      type: file.type,
      size: file.size,
    });
  } catch (error) {
    console.error("[SupportTicket] upload error:", error);
    return NextResponse.json({ message: "Upload failed" }, { status: 500 });
  }
}

export const POST = withAuth(upload, { roles: TICKET_ROLES, requireOrg: true });
