/** GET /api/performance/employees — active employees of the HR user's organization, for the assign screen. */
import Employee from "@/lib/db/models/payroll/Employee";
import { hrRoute, orgEmployeeFilter } from "@/lib/performance/server";

export const dynamic = "force-dynamic";

export const GET = hrRoute(async (req) => {
  const employees = await Employee.find(orgEmployeeFilter(req.org))
    .select("employeeId personalDetails.firstName personalDetails.lastName jobDetails.department jobDetails.designation")
    .sort({ "personalDetails.firstName": 1 })
    .lean();
  return {
    employees: employees.map((e) => ({
      _id: e._id,
      code: e.employeeId,
      name: `${e.personalDetails?.firstName || ""} ${e.personalDetails?.lastName || ""}`.trim(),
      department: e.jobDetails?.department || "",
      designation: e.jobDetails?.designation || "",
    })),
  };
});
