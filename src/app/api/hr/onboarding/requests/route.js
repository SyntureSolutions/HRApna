import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import Organization from "@/lib/db/models/Organization";
import { withAuth } from "@/lib/auth/withAuth";

/**
 * GET /api/hr/onboarding/requests
 * HR endpoint to fetch pending self-registration requests awaiting verification.
 */
async function getPendingRequests(req) {
  try {
    await dbConnect();

    const session = req.session;
    const orgId = req.orgId || session.organizationId || session.organization;

    const query = {
      $or: [
        { status: "PRE_ONBOARDING" },
        { employeeId: /^REG-/ },
        { onboardingStage: "kyc_submitted" }
      ]
    };

    if (orgId && session.role !== "super_admin") {
      query["jobDetails.organizationId"] = orgId;
    }

    const requests = await Employee.find(query)
      .populate("jobDetails.organizationId", "name code")
      .populate("jobDetails.departmentId", "name")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: requests.length,
      requests: requests.map(r => ({
        _id: r._id,
        provisionalId: r.employeeId,
        firstName: r.personalDetails?.firstName,
        lastName: r.personalDetails?.lastName,
        name: `${r.personalDetails?.firstName || ''} ${r.personalDetails?.lastName || ''}`.trim(),
        email: r.personalDetails?.email,
        phone: r.personalDetails?.phone,
        dob: r.personalDetails?.dob,
        gender: r.personalDetails?.gender,
        bloodGroup: r.personalDetails?.bloodGroup,
        fatherSpouseName: r.personalDetails?.fhName,
        address: r.personalDetails?.address,
        emergencyContact: r.personalDetails?.emergencyContact,
        department: r.jobDetails?.department || r.jobDetails?.departmentId?.name || "General",
        designation: r.jobDetails?.designation || "New Joiner",
        employeeType: r.jobDetails?.employeeType || "Full-Time",
        joiningDate: r.personalDetails?.dateOfJoining,
        organizationName: r.jobDetails?.organizationId?.name || "Company",
        bankAccount: r.salaryDetails?.bankAccount || {},
        panNumber: r.salaryDetails?.panNumber || "",
        aadharNumber: r.salaryDetails?.aadharNumber || "",
        uanNumber: r.salaryDetails?.uanNumber || "",
        documents: r.documents || [],
        status: r.status,
        onboardingStage: r.onboardingStage || "kyc_submitted",
        createdAt: r.createdAt
      }))
    });
  } catch (error) {
    console.error("Error fetching onboarding requests:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch pending requests" },
      { status: 500 }
    );
  }
}

export const GET = withAuth(getPendingRequests, { roles: ["hr", "admin", "super_admin", "org_admin"] });
