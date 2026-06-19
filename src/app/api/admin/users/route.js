import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import jwt from "jsonwebtoken";
import { sendUserWelcomeEmail } from "@/utils/notifications";

const JWT_SECRET = process.env.JWT_SECRET;

export async function GET(req) {
  try {
    await connectDB();
    
    // Extract authToken
    const token = req.cookies.get('authToken')?.value || req.cookies.get('employee_token')?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const userRole = decoded.role || 'employee';
    const orgId = decoded.organization;

    if (!orgId && userRole !== 'super_admin') {
      return NextResponse.json({ success: false, error: "Organization missing in token" }, { status: 400 });
    }

    // Build filters based on role
    let empQuery = {};
    let userQuery = {};

    if (userRole !== 'super_admin') {
      empQuery['jobDetails.organizationId'] = orgId;
      userQuery['organization'] = orgId;
    }

    // Fetch from both collections
    const employees = await Employee.find(empQuery)
      .select("employeeId personalDetails.firstName personalDetails.lastName personalDetails.email role modulePermissions isActive status")
      .lean();

    const users = await User.find(userQuery)
      .select("_id employeeId name email role modulePermissions isActive")
      .lean();

    // Standardize data format
    const formattedEmployees = employees.map(emp => ({
      _id: emp._id,
      employeeId: emp.employeeId,
      personalDetails: emp.personalDetails,
      role: emp.role,
      modulePermissions: emp.modulePermissions,
      isActive: emp.isActive !== false,
      status: emp.status || 'Active',
      isFromUserCollection: false
    }));

    const formattedUsers = users.map(u => ({
      _id: u._id,
      employeeId: u.employeeId || 'N/A',
      personalDetails: {
        firstName: u.name?.split(' ')[0] || u.name,
        lastName: u.name?.split(' ').slice(1).join(' ') || '',
        email: u.email
      },
      role: u.role,
      modulePermissions: u.modulePermissions || [],
      isActive: u.isActive !== false,
      status: u.isActive === false ? 'Inactive' : 'Active',
      isFromUserCollection: true
    }));

    const allStaff = [...formattedEmployees, ...formattedUsers].sort((a, b) => 
      (a.personalDetails.firstName || "").localeCompare(b.personalDetails.firstName || "")
    );
      
    return NextResponse.json({ success: true, data: allStaff }, { status: 200 });
  } catch (error) {
    console.error("Fetch Users Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectDB();

    const token = req.cookies.get('authToken')?.value || req.cookies.get('employee_token')?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const orgId = decoded.organization;

    if (!orgId && decoded.role !== 'super_admin') {
      console.log("POST /api/admin/users 400: Organization missing in token", { decoded });
      return NextResponse.json({ success: false, error: "Organization missing in token" }, { status: 400 });
    }

    const body = await req.json();
    const { firstName, lastName, email, role, department, designation, employeeId, modulePermissions } = body;

    if (!firstName || !lastName || !email || !employeeId) {
       console.log("POST /api/admin/users 400: Missing required fields", { firstName, lastName, email, employeeId });
       return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    // Use a simple default password as requested
    const generatedPassword = "Welcome@123";

    // Determine target collection based on role
    const isUserCollection = ['hr', 'admin', 'org_admin'].includes(role);

    if (isUserCollection) {
      // Check User collection for duplicates (case-insensitive)
      const emailLower = email.toLowerCase();
      const existing = await User.findOne({ email: { $regex: new RegExp(`^${emailLower}$`, 'i') } });
      if (existing) {
        console.log("POST /api/admin/users 400: Email already exists in Users", { email });
        return NextResponse.json({ success: false, error: "Email already exists in Users" }, { status: 400 });
      }

      // Hash password (User model might not have pre-save hook like Employee)
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash(generatedPassword, 10);

      const newUser = new User({
        name: `${firstName} ${lastName}`.trim(),
        email: email.toLowerCase(),
        password: hashedPassword,
        role: role,
        department: department || "General",
        employeeId: employeeId,
        organization: orgId,
        modulePermissions: modulePermissions || [],
        isActive: true
      });

      await newUser.save();
      
      // Send welcome email asynchronously
      sendUserWelcomeEmail(email, firstName, generatedPassword, role).catch(err => console.error("Email error:", err));
      
      return NextResponse.json({ success: true, data: newUser, collection: 'users' }, { status: 201 });

    } else {
      // Check Employee collection for duplicates
      const emailLower = email.toLowerCase();
      const existing = await Employee.findOne({ 
        $or: [{ employeeId }, { 'personalDetails.email': { $regex: new RegExp(`^${emailLower}$`, 'i') } }] 
      });
      
      if (existing) {
         console.log("POST /api/admin/users 400: Employee ID or Email already exists", { employeeId, email });
         return NextResponse.json({ success: false, error: "Employee ID or Email already exists" }, { status: 400 });
      }

      const newEmp = new Employee({
        employeeId,
        password: generatedPassword, // Employee schema handles hashing via pre-save hook
        role: role || "employee",
        modulePermissions: modulePermissions || [],
        personalDetails: {
          firstName,
          lastName,
          email: email.toLowerCase(),
          phone: "0000000000",
          dateOfJoining: new Date(),
        },
        jobDetails: {
          department: department || "General",
          designation: designation || "Staff",
          organizationId: orgId
        },
        salaryDetails: {
          bankAccount: {
            accountNumber: "PENDING",
            bankName: "PENDING",
            ifscCode: "PENDING",
          }
        },
        workingHr: 9,
        payslipStructure: {
          basicSalary: 0,
          earnings: [],
          deductions: [],
          additionalFields: []
        }
      });

      await newEmp.save();
      
      // Send welcome email asynchronously
      sendUserWelcomeEmail(email, firstName, generatedPassword, role).catch(err => console.error("Email error:", err));

      return NextResponse.json({ success: true, data: newEmp, collection: 'employees' }, { status: 201 });
    }
  } catch (error) {
    console.error("Create User Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
