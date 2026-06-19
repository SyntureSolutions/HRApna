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
import { withHR } from "@/lib/auth/withAuth";
import { sendCredentialsEmail } from "@/lib/email/sendActivationEmail";

async function generateEmployeeId(organizationId) {
  // Generate a unique employee ID: EMP{YY}{COUNT}
  const count = await Employee.countDocuments({ "jobDetails.organizationId": organizationId });
  const paddedCount = String(count + 1).padStart(4, "0");
  const year = new Date().getFullYear().toString().slice(-2);
  return `EMP${year}${paddedCount}`;
}

function generateRandomPassword() {
  return Math.floor(10000000 + Math.random() * 90000000).toString(); // 8 digit random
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
    const emailPromises = [];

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

        const plainPassword = generateRandomPassword();

        // Create Active record
        const newEmployee = await Employee.create({
          employeeId,
          role: "employee",
          password: plainPassword,
          status: "Active", // Made active immediately per request
          personalDetails: {
            firstName: emp.firstName.trim(),
            lastName: emp.lastName.trim(),
            email: emailLower,
            phone: emp.phone.trim(),
            dateOfJoining: new Date(emp.dateOfJoining),
            gender: emp.gender || "Male",
          },
          jobDetails: {
            department: emp.department.trim(),
            designation: emp.designation.trim(),
            employeeType: emp.employeeType || "Full-Time",
            organizationId: orgId,
            workLocation: emp.branch || emp.workLocation || null,
            workState: emp.workState || "Maharashtra",
            reportingManager: reportingManagerId,
            defaultShift: null, // Shift linking ignored for now
          },
          salaryDetails: {
            bankAccount: {
              bankName: emp.bankName || "N/A",
              accountNumber: emp.accountNumber || "N/A",
              ifscCode: emp.ifscCode || "N/A",
            }
          },
          // Minimal salary structure to satisfy required field
          payslipStructure: {
            basicSalary: 0,
            earnings: [],
            deductions: [],
          },
          workingHr: 9,
          onboardingStage: "completed",
          createdBy: session.id,
          updatedBy: session.id,
        });

        created.push(newEmployee);

        // Send credentials email
        const loginUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login`;
        const emailPromise = sendCredentialsEmail({
          to: emailLower,
          name: `${emp.firstName} ${emp.lastName}`,
          email: emailLower,
          password: plainPassword,
          loginUrl,
          companyName: emp.companyName || "Our Company",
        }).catch((emailErr) => {
          console.error(`[bulk-upload] Failed to send credentials email to ${emailLower}:`, emailErr.message);
        });
        emailPromises.push(emailPromise);
      } catch (empErr) {
        errors.push({
          email: emp.email || "unknown",
          reason: empErr.message,
        });
      }
    }

    // Wait for all emails to be sent before responding
    await Promise.allSettled(emailPromises);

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
