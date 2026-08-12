

import dbConnect from "../../../lib/db/connect"; // Adjust path to your MongoDB connection utility
import User from "../../../lib/db/models/User"; // Adjust path to your User model
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { logActivity } from "@/lib/logger";
import Organization from "@/lib/db/models/Organization";
 
export async function POST(req) {
  try {
    // Connect to MongoDB
    await dbConnect();
 
    // Parse the request body
    const { name, email, password, role, phone, organization, website, memberCount } = await req.json();
 
    if (!organization) {
      return NextResponse.json(
        { message: "Organization name is required" },
        { status: 400 }
      );
    }
    // Input validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Name, email, and password are required" },
        { status: 400 }
      );
    }
 
    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: "Email already registered" },
        { status: 400 }
      );
    }
 
    // Check if organization already exists
    const existingOrg = await Organization.findOne({ name: organization });
    if (existingOrg) {
      return NextResponse.json(
        { message: "Organization name already registered" },
        { status: 400 }
      );
    }
 
    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
 
    // Create new organization first
    const newOrganization = new Organization({
      companyName: organization,
      name: organization, // Added to fix CRM dashboard compatibility
      contactPerson: name,
      email: email, 
      mobile: phone || "Not Provided",
      website: website || "",
      memberCount: memberCount || 0, // Added so it shows team size correctly
      status: "PENDING_APPROVAL", // Needs Super Admin verification
    });
    
    await newOrganization.save();

    // Create new user (Org Admin)
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: role || "org_admin", 
      organization: newOrganization._id.toString(), // Link to Organization ObjectId
      isActive: false, // Cannot login until super admin verifies organization
      verificationStatus: "Pending",
    });
 
    // Save user to database
    await newUser.save();
    
    // Update Organization adminUserId to the new user now that they exist
    newOrganization.adminUserId = newUser._id;
    await newOrganization.save();

    // Log activity
    await logActivity({
      action: "created",
      entity: "User",
      entityId: newUser._id,
      description: `Registered new user: ${newUser.name} (${newUser.email}) - ${newUser.role}`,
      performedBy: {
        userId: newUser._id, // Self-registration usually
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      },
      details: {
        email: newUser.email,
        role: newUser.role,
        department: newUser.department
      },
      req: req
    });
 
    // Respond with success
    return NextResponse.json(
      {
        message: "Organization registered successfully. Please wait for Super Admin approval.",
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          organization: newOrganization.companyName,
          isActive: newUser.isActive,
          verificationStatus: newUser.verificationStatus,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "Server error during registration" },
      { status: 500 }
    );
  }
}
 