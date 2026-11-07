import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import Organization from "@/lib/db/models/Organization";
import mongoose from "mongoose";
import { withEmployee } from "@/lib/auth/withAuth";

async function getMyProfile(req) {
  try {
    await dbConnect();
    const session = req.session;

    let emp = null;

    // 1. Try finding by Employee _id
    if (session?.id && mongoose.Types.ObjectId.isValid(session.id)) {
      emp = await Employee.findById(session.id)
        .select("personalDetails jobDetails employeeId status");
    }

    // 2. If not found, session.id might be a User._id — find user and resolve Employee
    if (!emp && session?.id && mongoose.Types.ObjectId.isValid(session.id)) {
      const user = await User.findById(session.id).lean();
      if (user) {
        emp = await Employee.findOne({
          $or: [
            ...(user.employeeId ? [{ employeeId: { $regex: new RegExp(`^${user.employeeId}$`, 'i') } }] : []),
            ...(user.email ? [
              { email: user.email.toLowerCase() },
              { 'personalDetails.email': user.email.toLowerCase() }
            ] : [])
          ]
        }).select("personalDetails jobDetails employeeId status");
      }
    }

    // 3. Fallback: match by session.email or session.employeeId
    if (!emp && session?.email) {
      emp = await Employee.findOne({
        $or: [
          { email: session.email.toLowerCase() },
          { 'personalDetails.email': session.email.toLowerCase() }
        ]
      }).select("personalDetails jobDetails employeeId status");
    }

    if (!emp && (session?.employeeId || session?.empCode)) {
      const empCode = session.employeeId || session.empCode;
      emp = await Employee.findOne({
        employeeId: { $regex: new RegExp(`^${empCode}$`, 'i') }
      }).select("personalDetails jobDetails employeeId status");
    }

    // 4. If still not found, check if User document exists and return fallback profile
    if (!emp) {
      if (session?.id && mongoose.Types.ObjectId.isValid(session.id)) {
        const userDoc = await User.findById(session.id).lean();
        if (userDoc) {
          const parts = (userDoc.name || '').trim().split(' ');
          const fName = parts[0] || 'Employee';
          const lName = parts.slice(1).join(' ') || '';
          return NextResponse.json({
            success: true,
            profile: {
              firstName: fName,
              lastName: lName,
              email: userDoc.email || session?.email || '',
              phone: userDoc.phone || '',
              employeeId: userDoc.employeeId || 'N/A',
              designation: userDoc.designation || userDoc.role || 'Employee',
              department: userDoc.department || 'General',
              organizationName: 'WorkAxis',
              status: userDoc.status || 'Active',
            }
          });
        }
      }
      return NextResponse.json({ success: false, error: "Employee record not found." }, { status: 404 });
    }

    // Separately fetch the organization name
    let orgName = "";
    const orgId = emp.jobDetails?.organizationId || emp.jobDetails?.organization || session?.organizationId || session?.organization;
    if (orgId) {
      try {
        if (mongoose.Types.ObjectId.isValid(orgId)) {
          const org = await Organization.findById(orgId).select("name companyName");
          orgName = org?.name || org?.companyName || "";
        }
      } catch (e) { /* org lookup optional */ }
    }
    if (!orgName) orgName = "WorkAxis";

    return NextResponse.json({
      success: true,
      profile: {
        firstName: emp.personalDetails?.firstName || "",
        lastName: emp.personalDetails?.lastName || "",
        email: emp.personalDetails?.email || emp.email || session?.email || "",
        phone: emp.personalDetails?.phone || emp.personalDetails?.contactNumber || "",
        employeeId: emp.employeeId || "",
        designation: emp.jobDetails?.designation || "Employee",
        department: emp.jobDetails?.department || "General",
        organizationName: orgName,
        status: emp.status || "Active",
      }
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export const GET = withEmployee(getMyProfile);
