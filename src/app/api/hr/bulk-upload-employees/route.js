/**
 * POST /api/hr/bulk-upload-employees
 *
 * HR / Admin only.
 * Accepts a JSON array of employee records (parsed from CSV/Excel on the frontend)
 * and creates Active employee records for each one with auto-generated credentials.
 * Sends welcome emails to each candidate with their username and password.
 */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import BusinessUnit from "@/lib/db/models/crm/organization/BusinessUnit";
import Team from "@/lib/db/models/crm/organization/Team";
import Department from "@/lib/db/models/crm/Department/department";
import EmployeeType from "@/lib/db/models/crm/employee/EmployeeType";
import EmployeeCategory from "@/lib/db/models/crm/employee/EmployeeCategory";
import { withHR } from "@/lib/auth/withAuth";

async function generateEmployeeId(organizationId) {
  // Generate a unique employee ID: EMP{YY}{COUNT}
  const count = await Employee.countDocuments({ "jobDetails.organizationId": organizationId });
  const paddedCount = String(count + 1).padStart(4, "0");
  const year = new Date().getFullYear().toString().slice(-2);
  return `EMP${year}${paddedCount}`;
}

async function bulkUploadHandler(req) {
  try {
    await dbConnect();

    const session = req.session;
    const orgId = req.orgId;
    const body = await req.json();
    const { employees } = body;

    if (!employees || !Array.isArray(employees) || employees.length === 0) {
      return NextResponse.json(
        { message: "No employee records provided." },
        { status: 400 }
      );
    }

    if (employees.length > 200) {
      return NextResponse.json(
        { message: "Bulk upload is limited to 200 employees at a time." },
        { status: 400 }
      );
    }

    const created = [];
    const errors = [];
    let skipped = 0;

    for (const emp of employees) {
      try {
        // Validate required fields
        if (!emp.firstName || !emp.lastName || !emp.email || !emp.phone || !emp.department || !emp.designation || !emp.dateOfJoining) {
          errors.push({
            email: emp.email || "unknown",
            reason: "Missing required fields: firstName, lastName, email, phone, department, designation, dateOfJoining",
          });
          continue;
        }

        const emailLower = emp.email.toLowerCase().trim();

        // Check for duplicate email
        const existing = await Employee.findOne({ "personalDetails.email": emailLower });
        if (existing) {
          skipped++;
          errors.push({ email: emailLower, reason: "Employee with this email already exists." });
          continue;
        }

        // Check or generate Employee ID
        let employeeId = emp.employeeId?.trim();
        if (!employeeId) {
          employeeId = await generateEmployeeId(orgId);
        } else {
          // Verify it doesn't already exist
          const existingEmpId = await Employee.findOne({ employeeId });
          if (existingEmpId) {
            skipped++;
            errors.push({ email: emailLower, reason: `Employee Code ${employeeId} already exists.` });
            continue;
          }
        }

        // Find reporting manager ID (optional fallback)
        let reportingManagerId = null;
        if (emp.reportingManagerEmail) {
          const manager = await Employee.findOne({ "personalDetails.email": emp.reportingManagerEmail.toLowerCase().trim() });
          if (manager) reportingManagerId = manager._id;
        }
        
        // Find Business Unit ID
        let businessUnitId = null;
        if (emp.businessUnit) {
           const bu = await BusinessUnit.findOne({ name: new RegExp('^' + emp.businessUnit.trim() + '$', 'i'), organizationId: orgId });
           if (bu) businessUnitId = bu._id;
        }

        // Find Team ID
        let teamId = null;
        if (emp.team) {
           const tm = await Team.findOne({ name: new RegExp('^' + emp.team.trim() + '$', 'i'), organizationId: orgId });
           if (tm) teamId = tm._id;
        }

        // Find Department ID
        let departmentId = null;
        if (emp.department) {
           const dept = await Department.findOne({ departmentName: new RegExp('^' + emp.department.trim() + '$', 'i'), organizationId: orgId });
           if (dept) departmentId = dept._id;
        }

        // Find Employee Type ID
        let employeeTypeId = null;
        if (emp.employeeType) {
           const etype = await EmployeeType.findOne({ employeeType: new RegExp('^' + emp.employeeType.trim() + '$', 'i'), organizationId: orgId });
           if (etype) employeeTypeId = etype._id;
        }

        // Find Category ID
        let categoryId = null;
        if (emp.category) {
           const cat = await EmployeeCategory.findOne({ employeeCategory: new RegExp('^' + emp.category.trim() + '$', 'i'), organizationId: orgId });
           if (cat) categoryId = cat._id;
        }

        const plainPassword = employeeId;

        // Create Active record
        const newEmployee = await Employee.create({
          employeeId,
          role: emp.role || "employee",
          password: plainPassword,
          status: "Active", // Made active immediately per request
          personalDetails: {
            firstName: emp.firstName.trim(),
            lastName: emp.lastName?.trim() || "",
            email: emailLower,
            phone: emp.phone?.trim() || "",
            dateOfJoining: emp.dateOfJoining ? new Date(emp.dateOfJoining) : new Date(),
            gender: emp.gender || "Male",
          },
          jobDetails: {
            department: emp.department?.trim() || "",
            departmentId: departmentId,
            designation: emp.designation?.trim() || "",
            employeeType: emp.employeeType || "Full-Time",
            employeeTypeId: employeeTypeId,
            category: emp.category || "",
            categoryId: categoryId,
            organizationId: orgId,
            businessUnitId: businessUnitId,
            teamId: teamId,
            workLocation: emp.branch || emp.workLocation || null,
            workState: emp.workState || "Maharashtra",
            reportingManager: reportingManagerId,
            defaultShift: null, // Shift linking ignored for now
            biometricDeviceId: emp.biometricDeviceId?.trim() || null,
          },
          salaryDetails: {
            uanNumber: emp.uanNumber || "",
            panNumber: emp.panNumber || "",
            aadharNumber: emp.aadharNumber || emp.aadhaarNumber || "",
            pfApplicable: emp.pfApplicable !== undefined ? emp.pfApplicable : true,
            ptApplicable: emp.ptApplicable !== undefined ? emp.ptApplicable : true,
            esicApplicable: emp.esicApplicable !== undefined ? emp.esicApplicable : false,
            lwfApplicable: emp.lwfApplicable !== undefined ? emp.lwfApplicable : true,
            taxRegime: emp.taxRegime || "new",
            bankAccount: {
              bankName: emp.bankName || "N/A",
              accountNumber: emp.accountNumber || "N/A",
              ifscCode: emp.ifscCode || "N/A",
            }
          },
          payslipStructure: {
            basicSalary: emp.basicSalary || 0,
            earnings: [
                ...(emp.hra ? [{ name: "HRA", calculationType: "fixed", fixedAmount: Number(emp.hra) || 0, enabled: true }] : []),
                ...(emp.transportAllowance ? [{ name: "Transport Allowance", calculationType: "fixed", fixedAmount: Number(emp.transportAllowance) || 0, enabled: true }] : []),
                ...(emp.specialAllowance ? [{ name: "Special Allowance", calculationType: "fixed", fixedAmount: Number(emp.specialAllowance) || 0, enabled: true }] : [])
            ],
            deductions: emp.deductions || [],
          },
          workingHr: emp.workingHr || 9,
          probation: emp.probation || "no",
          gratuityApplicable: emp.gratuityApplicable || "no",
          onboardingStage: "completed",
          createdBy: session.id,
          updatedBy: session.id,
        });

        created.push(newEmployee);

      } catch (empErr) {
        errors.push({
          email: emp.email || "unknown",
          reason: empErr.message,
        });
      }
    }

    return NextResponse.json({
      message: `Bulk upload complete. ${created.length} created, ${skipped} skipped.`,
      created: created.length,
      skipped,
      errors,
      employees: created.map((e) => ({
        _id: e._id,
        employeeId: e.employeeId,
        name: `${e.personalDetails.firstName} ${e.personalDetails.lastName}`,
        email: e.personalDetails.email,
        status: e.status,
      })),
    });
  } catch (err) {
    console.error("[POST /api/hr/bulk-upload-employees]", err);
    return NextResponse.json({ message: "Server error: " + err.message }, { status: 500 });
  }
}

export const POST = withHR(bulkUploadHandler);
