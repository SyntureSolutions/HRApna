import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import EmployeeType from "@/lib/db/models/crm/employee/EmployeeType";
import Organization from "@/lib/db/models/crm/organization/Organization";
import Department from "@/lib/db/models/crm/Department/department";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();
    console.log("Request body:", body);

    const { organizationName, departmentName, employeeType, createdBy } = body;

    // Validate required fields
    if (!organizationName || !departmentName || !employeeType) {
      return NextResponse.json(
        { error: "Organization, department, and employee type are required" },
        { status: 400 }
      );
    }

    // Find organization by name
    const organization = await Organization.findOne({ name: organizationName });
    if (!organization) {
      return NextResponse.json(
        { error: "Organization not found" },
        { status: 404 }
      );
    }

    // Find department by name and organization
    const department = await Department.findOne({ 
      departmentName: departmentName,
      organizationId: organization._id 
    });
    
    if (!department) {
      return NextResponse.json(
        { error: "Department not found in the specified organization" },
        { status: 404 }
      );
    }

    // Check if employee type already exists
    const existingEmployeeType = await EmployeeType.findOne({
      organizationId: organization._id,
      departmentId: department._id,
      employeeType: employeeType.trim()
    });

    if (existingEmployeeType) {
      return NextResponse.json(
        { error: "Employee type already exists for this department" },
        { status: 409 }
      );
    }

    // Create payload with ObjectId references
    const payload = {
      organizationId: organization._id,
      departmentId: department._id,
      employeeType: employeeType.trim(),
      createdBy: createdBy || "66e2f79f3b8d2e1f1a9d9c33"
    };

    console.log("Creating employee type with payload:", payload);

    const newEmployeeType = await EmployeeType.create(payload);

    // Populate the created document for response
    const populatedEmployeeType = await EmployeeType.findById(newEmployeeType._id)
      .populate("organizationId", "name")
      .populate("departmentId", "departmentName")
      .populate("createdBy", "name");

    console.log("Created employee type:", populatedEmployeeType);

    return NextResponse.json(
      { 
        message: "Employee Type created successfully", 
        employeeType: populatedEmployeeType 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating employee type:", error);
    
    // Handle duplicate employee type error
    if (error.code === 11000) {
      return NextResponse.json(
        { error: "Employee type already exists for this department" },
        { status: 409 }
      );
    }

    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}

export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 20;
    let organizationId = searchParams.get("organizationId");
    const departmentId = searchParams.get("departmentId");

    // --- ENFORCE TENANT ISOLATION ---
    const token = request.cookies.get('authToken')?.value || request.cookies.get('employee_token')?.value;
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const userRole = decoded.role || 'employee';
        // Force the filter to the user's org if they are not a super_admin
        if (userRole !== 'super_admin' && decoded.organization) {
          organizationId = decoded.organization;
        }
      } catch (err) {
        console.error("Token verification failed in GET employee types:", err);
      }
    }

    // Build query
    let query = {};
    if (organizationId) {
      const mongoose = require('mongoose');
      if (!mongoose.Types.ObjectId.isValid(organizationId)) {
        const orgByName = await Organization.findOne({ name: organizationId });
        if (orgByName) {
          query.organizationId = orgByName._id;
        } else {
          return NextResponse.json({
            data: [],
            pagination: { total: 0, page, limit, pages: 0 },
          });
        }
      } else {
        query.organizationId = organizationId;
      }
    }
    if (departmentId) query.departmentId = departmentId;

    const data = await EmployeeType.find(query)
      .populate("organizationId", "name")
      .populate("departmentId", "departmentName")
      .populate("createdBy", "name")
      .populate("updatedBy", "name")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await EmployeeType.countDocuments(query);
    
    return NextResponse.json({
      data,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching employee types:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}