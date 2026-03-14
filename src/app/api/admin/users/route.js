import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";

export async function GET(req) {
  try {
    await connectDB();
    
    // In a real production system, you would check admin permissions here via JWT
    
    // Fetch all employees with minimal data needed for user management
    const users = await Employee.find({})
      .select("employeeId personalDetails.firstName personalDetails.lastName personalDetails.email role modulePermissions isActive status")
      .sort({ "personalDetails.firstName": 1 })
      .lean();
      
    return NextResponse.json({ success: true, data: users }, { status: 200 });
  } catch (error) {
    console.error("Fetch Users Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    
    const { firstName, lastName, email, role, department, designation, employeeId, password, modulePermissions } = body;

    if (!firstName || !lastName || !email || !employeeId || !password) {
       return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    // Check if email or employeeId already exists
    const existing = await Employee.findOne({ 
      $or: [{ employeeId }, { 'personalDetails.email': email }] 
    });
    
    if (existing) {
       return NextResponse.json({ success: false, error: "Employee ID or Email already exists" }, { status: 400 });
    }

    const newEmp = new Employee({
      employeeId,
      password, // The pre-save hook in Employee schema will hash this
      role: role || "employee",
      modulePermissions: modulePermissions || [],
      personalDetails: {
        firstName,
        lastName,
        email,
        phone: "0000000000",
        dateOfJoining: new Date(),
      },
      jobDetails: {
        department: department || "General",
        designation: designation || "Staff",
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

    return NextResponse.json({ success: true, data: newEmp }, { status: 201 });
  } catch (error) {
    console.error("Create User Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
