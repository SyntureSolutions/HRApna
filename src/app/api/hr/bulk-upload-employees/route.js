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
           const buName = String(emp.businessUnit).trim();
           let bu = await BusinessUnit.findOne({ unitName: new RegExp('^' + buName + '$', 'i'), organizationId: orgId });
           if (!bu) {
             bu = await BusinessUnit.create({ unitName: buName, organizationId: orgId });
           }
           businessUnitId = bu._id;
        }

        // Find or Create Department ID
        let departmentId = null;
        if (emp.department) {
           const deptName = String(emp.department).trim();
           let dept = await Department.findOne({ departmentName: new RegExp('^' + deptName + '$', 'i'), organizationId: orgId });
           if (!dept) {
             dept = await Department.create({ departmentName: deptName, organizationId: orgId });
           }
           departmentId = dept._id;
        }

        // Find or Create Employee Type ID
        let employeeTypeId = null;
        if (emp.employeeType && departmentId) {
           const typeName = String(emp.employeeType).trim();
           let etype = await EmployeeType.findOne({ employeeType: new RegExp('^' + typeName + '$', 'i'), organizationId: orgId, departmentId });
           if (!etype) {
             etype = await EmployeeType.create({ employeeType: typeName, organizationId: orgId, departmentId });
           }
           employeeTypeId = etype._id;
        }

        // Find or Create Category ID
        let categoryId = null;
        if (emp.category && departmentId && employeeTypeId) {
           const catName = String(emp.category).trim();
           let cat = await EmployeeCategory.findOne({ employeeCategory: new RegExp('^' + catName + '$', 'i'), organizationId: orgId, departmentId, employeeTypeId });
           if (!cat) {
             cat = await EmployeeCategory.create({ employeeCategory: catName, organizationId: orgId, departmentId, employeeTypeId });
           }
           categoryId = cat._id;
        }

        const plainPassword = employeeId;

        // Create Active record
        const newEmployee = await Employee.create({
          employeeId,
          role: emp.role || "employee",
          password: plainPassword,
          status: "Active", // Made active immediately per request
          personalDetails: {
            firstName: String(emp.firstName || "").trim(),
            lastName: String(emp.lastName || "").trim(),
            email: emailLower,
            phone: String(emp.phone || "").trim(),
            dateOfJoining: emp.dateOfJoining ? new Date(emp.dateOfJoining) : new Date(),
            gender: emp.gender || "Male",
            address: { street: String(emp.address || "") },
          },
          jobDetails: {
            department: String(emp.department || "").trim(),
            departmentId: departmentId,
            designation: String(emp.designation || "").trim(),
            employeeType: emp.employeeType || "Full-Time",
            employeeTypeId: employeeTypeId,
            category: emp.category || "",
            categoryId: categoryId,
            organizationId: orgId,
            businessUnitId: businessUnitId,
            workState: emp.workState || "Maharashtra",
            reportingManager: reportingManagerId,
            defaultShift: null, // Shift linking ignored for now
          },
          salaryDetails: {
            uanNumber: emp.uanNumber || "",
            panNumber: emp.panNumber || "",
            aadharNumber: emp.aadharNumber || emp.aadhaarNumber || "",
            bankAccount: {
              bankName: emp.bankName || "N/A",
              accountNumber: emp.accountNumber || "N/A",
              ifscCode: emp.ifscCode || "N/A",
            }
          },
          pfApplicable: emp.pfApplicable ? "yes" : "no",
          esicApplicable: emp.esicApplicable ? "yes" : "no",
          gratuityApplicable: emp.gratuityApplicable ? "yes" : "no",
          payrollPreferences: {
            taxRegime: emp.taxRegime === "old" ? "Old" : "New",
            lwfApplicable: emp.lwfApplicable ? "yes" : "no",
            esicApplicable: emp.esicApplicable ? "yes" : "no",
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
          workingHr: emp.workingHours || 9,
          onboardingStage: "completed",
          createdBy: session.id,
          updatedBy: session.id,
          leaveQuotas: { Casual: 12, Sick: 12, Earned: 15 }
        });

        // Initialize LeaveLedger with starting balances
        const initialLeaves = [];
        const quotaKeys = Object.keys(newEmployee.leaveQuotas || { Casual: 12, Sick: 12, Earned: 15 });
        for (const key of quotaKeys) {
          const days = newEmployee.leaveQuotas[key];
          if (days > 0) {
            initialLeaves.push({
              employeeId: newEmployee._id,
              leaveTypeCode: key,
              transactionType: 'Accrual',
              days: days,
              balanceBefore: 0,
              balanceAfter: days,
              remarks: 'Initial Quota Allocation',
              effectiveDate: new Date(),
              referenceId: newEmployee._id
            });
          }
        }
        
        if (initialLeaves.length > 0) {
          const LeaveLedger = (await import('@/lib/db/models/payroll/LeaveLedger')).default;
          await LeaveLedger.insertMany(initialLeaves);
        }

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
