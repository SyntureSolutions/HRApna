import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import Organization from "@/lib/db/models/Organization";
import mongoose from "mongoose";
import { withEmployee } from "@/lib/auth/withAuth";

async function getMyProfile(req) {
  try {
    await dbConnect();
    const session = req.session;

    let emp = null;

    // Direct Employee login: session.id = employee._id
    if (mongoose.Types.ObjectId.isValid(session.id)) {
      emp = await Employee.findById(session.id)
        .select("personalDetails jobDetails employeeId status");
    }

    if (!emp) {
      return NextResponse.json({ success: false, error: "Employee record not found." }, { status: 404 });
    }

    // Separately fetch the organization name
    let orgName = "";
    if (emp.jobDetails?.organizationId) {
      try {
        const org = await Organization.findById(emp.jobDetails.organizationId).select("name companyName");
        orgName = org?.name || org?.companyName || "";
      } catch (e) { /* org lookup optional */ }
    }

    return NextResponse.json({
      success: true,
      profile: {
        firstName: emp.personalDetails?.firstName || "",
        lastName: emp.personalDetails?.lastName || "",
        email: emp.personalDetails?.email || "",
        phone: emp.personalDetails?.phone || emp.personalDetails?.contactNumber || "",
        employeeId: emp.employeeId || "",
        designation: emp.jobDetails?.designation || "",
        department: emp.jobDetails?.department || "",
        organizationName: orgName,
        status: emp.status || "Active",
      }
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export const GET = withEmployee(getMyProfile);
