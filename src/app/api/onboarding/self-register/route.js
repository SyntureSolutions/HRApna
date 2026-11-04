import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import bcrypt from "bcryptjs";

/**
 * POST /api/onboarding/self-register
 * Public endpoint for candidates to register and submit self-onboarding details & documents.
 */
export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();

    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      organizationId,
      personalDetails = {},
      jobDetails = {},
      salaryDetails = {},
      documents = []
    } = body;

    // 1. Validation
    if (!firstName || !lastName || !email || !phone || !password || !organizationId) {
      return NextResponse.json(
        { success: false, message: "Basic account details and organization are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check existing User
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "An account with this email address already exists. Please log in or use another email." },
        { status: 409 }
      );
    }

    // Check existing Employee
    const existingEmp = await Employee.findOne({ "personalDetails.email": cleanEmail });
    if (existingEmp) {
      return NextResponse.json(
        { success: false, message: "An employee record with this email already exists." },
        { status: 409 }
      );
    }

    // 2. Generate a unique provisional application/registration ID
    const count = await Employee.countDocuments({ employeeId: /^REG-/ });
    const provisionalId = `REG-${new Date().getFullYear().toString().slice(-2)}${String(count + 1).padStart(4, "0")}`;

    // 3. Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Create User Account (Inactive until HR verifies)
    const newUser = await User.create({
      name: `${firstName} ${lastName}`.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: "employee",
      organizationId,
      employeeId: provisionalId,
      status: "pending_activation",
      isActive: false, // Prevents login to internal dashboards
      verificationStatus: "Pending",
    });

    // Format documents array
    const formattedDocs = (Array.isArray(documents) ? documents : Object.values(documents)).filter(d => d && d.url).map(d => ({
      id: d.id || `doc_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      name: d.name || d.docType || "Document",
      type: d.type || "file",
      size: d.size || 0,
      category: d.docType || "KYC",
      categoryName: d.docType || "KYC Document",
      uploadDate: new Date(),
      url: d.url,
      cloudinaryId: d.cloudinaryId || "",
      cloudinaryUrl: d.url,
    }));

    // 5. Create Employee Profile with PRE_ONBOARDING status
    const newEmployee = await Employee.create({
      employeeId: provisionalId,
      password: hashedPassword,
      role: "employee",
      personalDetails: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        dateOfJoining: jobDetails.joiningDate ? new Date(jobDetails.joiningDate) : new Date(),
        bloodGroup: personalDetails.bloodGroup || "",
        fhName: personalDetails.fatherSpouseName || "",
        gender: personalDetails.gender || "Other",
        dob: personalDetails.dob ? new Date(personalDetails.dob) : undefined,
        address: personalDetails.currentAddress || { street: "", city: "", state: "", zipCode: "" },
        emergencyContact: personalDetails.emergencyContact || { name: "", relationship: "", phone: "", address: "" }
      },
      jobDetails: {
        organizationId,
        department: jobDetails.department || "General",
        departmentId: jobDetails.departmentId || null,
        designation: jobDetails.designation || "New Joiner",
        employeeType: jobDetails.employeeType || "Full-Time",
      },
      salaryDetails: {
        panNumber: (salaryDetails.panNumber || "").toUpperCase().trim(),
        aadharNumber: (salaryDetails.aadharNumber || "").replace(/\s/g, ""),
        uanNumber: (salaryDetails.uanNumber || "").trim(),
        bankAccount: {
          accountNumber: salaryDetails.bankAccount?.accountNumber || "",
          bankName: salaryDetails.bankAccount?.bankName || "",
          ifscCode: (salaryDetails.bankAccount?.ifscCode || "").toUpperCase().trim(),
          branch: salaryDetails.bankAccount?.branch || "",
        }
      },
      documents: formattedDocs,
      status: "PRE_ONBOARDING",
      onboardingStage: "kyc_submitted",
      isCompliant: false,
      workingHr: 9,
      payslipStructure: {
        salaryType: "monthly",
        basicSalary: 0,
        grossSalary: 0
      },
      createdBy: newUser._id,
      updatedBy: newUser._id
    });

    return NextResponse.json({
      success: true,
      message: "Registration and documents submitted successfully for HR verification.",
      applicationNumber: provisionalId,
      candidate: {
        name: `${firstName} ${lastName}`.trim(),
        email: cleanEmail,
        provisionalId
      }
    }, { status: 201 });

  } catch (error) {
    console.error("Error in self-register route:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to submit self-registration."
    }, { status: 500 });
  }
}

