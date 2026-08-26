import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Designation from "@/lib/db/models/crm/Designation/Designation";
import Department from "@/lib/db/models/crm/Department/department";

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const departmentId = searchParams.get("departmentId");
    const organizationId = searchParams.get("organizationId");

    let filter = {};
    if (departmentId) filter.departmentId = departmentId;
    if (organizationId) filter.organizationId = organizationId;

    const designations = await Designation.find(filter).populate('departmentId', 'departmentName');
    
    return NextResponse.json({ success: true, designations });
  } catch (error) {
    console.error("GET Designations Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { name, departmentId, organizationId, requiredWorkforce, createdBy } = body;

    if (!name || !departmentId || !organizationId) {
      return NextResponse.json({ error: "Name, Department, and Organization are required" }, { status: 400 });
    }

    // Verify department belongs to organization
    const dept = await Department.findOne({ _id: departmentId, organizationId });
    if (!dept) {
      return NextResponse.json({ error: "Invalid department for this organization" }, { status: 400 });
    }

    const designation = await Designation.create({
      name,
      departmentId,
      organizationId,
      requiredWorkforce: requiredWorkforce || 1,
      createdBy: createdBy || undefined
    });

    return NextResponse.json({ success: true, designation }, { status: 201 });
  } catch (error) {
    console.error("POST Designation Error:", error);
    if (error.code === 11000) {
      return NextResponse.json({ error: "A designation with this name already exists in this department." }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
