import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import cloudinary from "@/lib/cloudinary";

/**
 * POST /api/onboarding/upload-doc
 * Public upload endpoint for onboarding documents.
 * Uploads file to Cloudinary and returns secure URL and metadata.
 */
export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const docType = formData.get("docType") || "document";

    if (!file || file.size === 0) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }

    // Limit size to 10MB
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ success: false, error: "File exceeds 10MB limit" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const isPdf = file.type === "application/pdf" || file.name?.toLowerCase().endsWith(".pdf");

    // Sanitize docType to prevent invalid characters, slashes, or whitespace in Cloudinary public_id
    const cleanDocType = String(docType)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "") || "document";

    const publicId = `${cleanDocType}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadOptions = {
        folder: "hrms/onboarding_documents",
        resource_type: isPdf ? "raw" : "auto",
        public_id: publicId,
        overwrite: true
      };

      const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          reject(error);
        } else {
          resolve(result);
        }
      });

      stream.end(buffer);
    });

    return NextResponse.json({
      success: true,
      url: uploadResult.secure_url,
      cloudinaryId: uploadResult.public_id,
      name: file.name,
      size: file.size,
      type: file.type || (isPdf ? "application/pdf" : "image/jpeg"),
      docType
    });
  } catch (error) {
    console.error("Error in upload-doc route:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to upload document" },
      { status: 500 }
    );
  }
}
