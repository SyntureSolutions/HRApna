import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Department from "@/lib/db/models/crm/Department/department";
import EmployeeType from "@/lib/db/models/crm/employee/EmployeeType";
import EmployeeCategory from "@/lib/db/models/crm/employee/EmployeeCategory";
import EmployeeSubCategory from "@/lib/db/models/crm/employee/EmployeeSubCategory";
import BusinessUnit from "@/lib/db/models/crm/organization/BusinessUnit";
import Employee from "@/lib/db/models/payroll/Employee";
import { withOrgAdmin } from "@/lib/auth/withAuth";
import bcrypt from "bcryptjs";

async function generateEmployeeId(organizationId) {
  const count = await Employee.countDocuments({ "jobDetails.organizationId": organizationId });
  const paddedCount = String(count + 1).padStart(4, "0");
  const year = new Date().getFullYear().toString().slice(-2);
  return `EMP${year}${paddedCount}`;
}

async function bulkUploadSettingsHandler(req) {
  try {
    await dbConnect();
    const session = req.session;
    const orgId = req.orgId;
    const body = await req.json();

    const { departments, employeeTypes, categories, subCategories, businessUnits, hrManager } = body;

    const results = {
      departmentsCreated: 0,
      employeeTypesCreated: 0,
      categoriesCreated: 0,
      subCategoriesCreated: 0,
      businessUnitsCreated: 0,
      hrCreated: false,
      errors: []
    };

    // Bulk Insert Departments
    let defaultDeptId = null;
    if (departments && Array.isArray(departments)) {
      for (const dept of departments) {
        if (!dept.name) continue;
        const exists = await Department.findOne({ organizationId: orgId, departmentName: dept.name });
        let createdDept;
        if (!exists) {
          createdDept = await Department.create({
            organizationId: orgId,
            departmentName: dept.name, // Fixed field name
            status: "Active",
            createdBy: session.id,
          });
          results.departmentsCreated++;
        } else {
          createdDept = exists;
        }
        if (!defaultDeptId) defaultDeptId = createdDept._id;
      }
    }
    
    // Ensure we have a default department for the types
    if (!defaultDeptId) {
       const existingDept = await Department.findOne({ organizationId: orgId });
       if (existingDept) {
           defaultDeptId = existingDept._id;
       } else {
           const newDept = await Department.create({ organizationId: orgId, departmentName: "General", status: "Active", createdBy: session.id });
           defaultDeptId = newDept._id;
       }
    }

    // Bulk Insert Employee Types
    let defaultEmpTypeId = null;
    if (employeeTypes && Array.isArray(employeeTypes)) {
      for (const type of employeeTypes) {
        if (!type.name) continue;
        const exists = await EmployeeType.findOne({ organizationId: orgId, employeeType: type.name });
        let createdType;
        if (!exists) {
          createdType = await EmployeeType.create({
            organizationId: orgId,
            departmentId: defaultDeptId, // Required field
            employeeType: type.name, // Fixed field name
            createdBy: session.id,
          });
          results.employeeTypesCreated++;
        } else {
          createdType = exists;
        }
        if (!defaultEmpTypeId) defaultEmpTypeId = createdType._id;
      }
    }

    if (!defaultEmpTypeId) {
       const existingType = await EmployeeType.findOne({ organizationId: orgId });
       if (existingType) {
           defaultEmpTypeId = existingType._id;
       } else {
           const newType = await EmployeeType.create({ organizationId: orgId, departmentId: defaultDeptId, employeeType: "Standard", createdBy: session.id });
           defaultEmpTypeId = newType._id;
       }
    }

    // Bulk Insert Categories
    let defaultCatId = null;
    if (categories && Array.isArray(categories)) {
      for (const cat of categories) {
        if (!cat.name) continue;
        const exists = await EmployeeCategory.findOne({ organizationId: orgId, employeeCategory: cat.name });
        let createdCat;
        if (!exists) {
          createdCat = await EmployeeCategory.create({
            organizationId: orgId,
            departmentId: defaultDeptId, // Required field
            employeeTypeId: defaultEmpTypeId, // Required field
            employeeCategory: cat.name, // Fixed field name
            createdBy: session.id,
          });
          results.categoriesCreated++;
        } else {
          createdCat = exists;
        }
        if (!defaultCatId) defaultCatId = createdCat._id;
      }
    }

    if (!defaultCatId) {
       const existingCat = await EmployeeCategory.findOne({ organizationId: orgId });
       if (existingCat) {
           defaultCatId = existingCat._id;
       } else {
           const newCat = await EmployeeCategory.create({ organizationId: orgId, departmentId: defaultDeptId, employeeTypeId: defaultEmpTypeId, employeeCategory: "Standard", createdBy: session.id });
           defaultCatId = newCat._id;
       }
    }

    // Bulk Insert Sub-Categories
    if (subCategories && Array.isArray(subCategories)) {
      for (const sub of subCategories) {
        if (!sub.name) continue;
        const exists = await EmployeeSubCategory.findOne({ organizationId: orgId, employeeSubCategory: sub.name });
        if (!exists) {
          await EmployeeSubCategory.create({
            organizationId: orgId,
            departmentId: defaultDeptId, // Required field
            employeeTypeId: defaultEmpTypeId, // Required field
            employeeCategoryId: defaultCatId, // Required field
            employeeSubCategory: sub.name, // Fixed field name
            createdBy: session.id,
          });
          results.subCategoriesCreated++;
        }
      }
    }

    // Bulk Insert Business Units
    if (businessUnits && Array.isArray(businessUnits)) {
      for (const bu of businessUnits) {
        if (!bu.name) continue;
        const exists = await BusinessUnit.findOne({ organizationId: orgId, name: bu.name });
        if (!exists) {
          await BusinessUnit.create({
            organizationId: orgId,
            name: bu.name,
            code: bu.code || bu.name.substring(0, 3).toUpperCase(),
            location: bu.location || "Default",
            status: "Active",
            createdBy: session.id,
          });
          results.businessUnitsCreated++;
        }
      }
    }

    // Create HR Manager Profile
    if (hrManager && hrManager.firstName && hrManager.email) {
      const emailLower = hrManager.email.toLowerCase().trim();
      const existingHR = await Employee.findOne({ "personalDetails.email": emailLower });
      
      if (!existingHR) {
        let employeeId = hrManager.employeeId?.trim();
        if (!employeeId) employeeId = await generateEmployeeId(orgId);

        // Password is exactly the Employee ID
        const plainPassword = employeeId;
        const hashedPassword = await bcrypt.hash(plainPassword, 10);

        await Employee.create({
          employeeId,
          role: "hr",
          password: hashedPassword,
          status: "Active",
          personalDetails: {
            firstName: hrManager.firstName.trim(),
            lastName: hrManager.lastName?.trim() || "",
            email: emailLower,
            phone: hrManager.phone?.trim() || "",
            dateOfJoining: hrManager.dateOfJoining ? new Date(hrManager.dateOfJoining) : new Date(),
            gender: hrManager.gender || "Male",
          },
          jobDetails: {
            department: hrManager.department?.trim() || "Human Resources",
            designation: hrManager.designation?.trim() || "HR Manager",
            employeeType: hrManager.employeeType || "Full-Time",
            organizationId: orgId,
            workLocation: hrManager.branch || null,
            workState: hrManager.workState || "Maharashtra",
          },
          salaryDetails: {
            uanNumber: hrManager.uanNumber || "",
            panNumber: hrManager.panNumber || "",
            aadharNumber: hrManager.aadharNumber || "",
            pfApplicable: hrManager.pfApplicable !== undefined ? hrManager.pfApplicable : true,
            ptApplicable: hrManager.ptApplicable !== undefined ? hrManager.ptApplicable : true,
            esicApplicable: hrManager.esicApplicable !== undefined ? hrManager.esicApplicable : false,
            lwfApplicable: hrManager.lwfApplicable !== undefined ? hrManager.lwfApplicable : true,
            taxRegime: hrManager.taxRegime || "new",
            bankAccount: {
              bankName: hrManager.bankName || "",
              accountNumber: hrManager.accountNumber || "",
              ifscCode: hrManager.ifscCode || "",
            }
          },
          payslipStructure: {
            basicSalary: hrManager.basicSalary || 0,
            earnings: [
                ...(hrManager.hra ? [{ name: "HRA", calculationType: "fixed", fixedAmount: Number(hrManager.hra) || 0, enabled: true }] : []),
                ...(hrManager.transportAllowance ? [{ name: "Transport Allowance", calculationType: "fixed", fixedAmount: Number(hrManager.transportAllowance) || 0, enabled: true }] : []),
                ...(hrManager.specialAllowance ? [{ name: "Special Allowance", calculationType: "fixed", fixedAmount: Number(hrManager.specialAllowance) || 0, enabled: true }] : [])
            ],
            deductions: hrManager.deductions || [],
          },
          workingHr: hrManager.workingHr || 9,
          onboardingStage: "completed",
          createdBy: session.id,
          updatedBy: session.id,
        });
        results.hrCreated = true;
      } else {
        results.errors.push({ email: emailLower, reason: "HR Manager email already exists." });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Organization settings and HR bulk upload completed successfully.",
      results
    });

  } catch (err) {
    console.error("[POST /api/org-admin/bulk-upload-settings]", err);
    return NextResponse.json({ success: false, message: "Server error: " + err.message }, { status: 500 });
  }
}

export const POST = withOrgAdmin(bulkUploadSettingsHandler);
