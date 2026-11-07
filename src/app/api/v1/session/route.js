
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import Department from "@/lib/db/models/crm/Department/department";
import SalesUser from "@/lib/db/models/sales/SalesUser";

const JWT_SECRET = process.env.JWT_SECRET;

console.log("Loading /api/auth/session route module - Initializing imports");
console.log("DEBUG: Process platform:", process.platform, "Node version:", process.version);

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const requestId = Math.random().toString(36).substring(7);
  try {
    console.log(`[${requestId}] --- Session API Hit ---`, {
      time: new Date().toISOString(),
      url: req.url,
      method: req.method,
      cookies: req.cookies.getAll().map(c => c.name)
    });

    if (!JWT_SECRET) {
      console.error(`[${requestId}] JWT_SECRET is not set`);
      return NextResponse.json({ message: 'Server configuration error: JWT_SECRET missing' }, { status: 500 });
    }

    try {
      console.log(`[${requestId}] Connecting to database...`);
      await dbConnect();
      console.log(`[${requestId}] Database connected`);
    } catch (dbError) {
      console.error(`[${requestId}] Database connection failed during session check:`, dbError);
      return NextResponse.json({ message: 'Database connection failed' }, { status: 503 });
    }

    // Get the authToken or employee_token cookie
    const token = req.cookies.get('authToken')?.value || req.cookies.get('employee_token')?.value;

    if (!token) {
      console.log(`[${requestId}] No token found in cookies - No active session`);
      return NextResponse.json({ user: null, message: 'No active session found' }, { status: 200 });
    }

    // Verify and decode the JWT
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
      console.log(`[${requestId}] Token verified for role: ${decoded.role}`);
    } catch (error) {
      console.error(`[${requestId}] Invalid or expired token:`, error.message);
      return NextResponse.json({ user: null, message: 'Invalid or expired session' }, { status: 200 });
    }

    // Extract role and department from token
    const { id, role, department } = decoded;

    // Determine the actual role and department
    const userRole = role || 'employee'; // Default to employee if role not present
    let userDepartment = department;

    // If department is not in token, try to get it from designation or other fields
    if (!userDepartment && decoded.designation) {
      // You might need to map designations to departments
      userDepartment = decoded.designation.toLowerCase();
    }

    // Handle admin, super_admin, or org_admin user
    if (userRole === 'admin' || userRole === 'super_admin') {
      const user = await User.findOne({ _id: id, sessionToken: token }).lean();

      if (!user) {
        return NextResponse.json({ user: null, message: 'User session not found or invalid' }, { status: 200 });
      }

      // Check if user has a valid admin role
      const userRoleStr = (user.role || '').toString().trim().toLowerCase();
      const userDeptStr = (user.department || '').toString().trim().toLowerCase();
      const isAdminUser = ['admin', 'super_admin'].includes(userRoleStr) || (userDeptStr === 'admin');
      if (!isAdminUser) {
        return NextResponse.json({ message: 'Unauthorized for admin access' }, { status: 403 });
      }

      return NextResponse.json({
        user: {
          id: user._id.toString(),
          name: user.name,
          role: userRoleStr,
          email: user.email,
          department: user.department || 'admin',
          organization: user.organization,
          modulePermissions: [], // Admins typically have bypass/god mode
        },
      });
    }

    // Handle supervisor, employee, or hr user
    if (['supervisor', 'employee', 'hr', 'org_admin'].includes(userRole)) {
      let employee = await Employee.findOne({ _id: id, sessionToken: token }).lean();
      let isFromUserCollection = false;
      let userDoc = null;

      // Fallback: Check if they are registered via external portal and exist in User collection
      if (!employee) {
        userDoc = await User.findOne({ _id: id, sessionToken: token }).lean();
        if (userDoc) {
          isFromUserCollection = true;
          // Also look for matching Employee record to get complete HR data
          employee = await Employee.findOne({
            $or: [
              ...(userDoc.employeeId ? [{ employeeId: { $regex: new RegExp(`^${userDoc.employeeId}$`, 'i') } }] : []),
              ...(userDoc.email ? [
                { email: userDoc.email.toLowerCase() },
                { 'personalDetails.email': userDoc.email.toLowerCase() }
              ] : [])
            ]
          }).lean();

          if (!employee) {
            employee = userDoc;
          }
        }
      }

      if (!employee) {
        return NextResponse.json({ user: null, message: `${userRole} session not found or invalid` }, { status: 200 });
      }

      const isActualEmployee = !!employee.personalDetails || !!employee.jobDetails;

      // Fetch department permissions for base employee roles
      let permissions = [];
      const empDeptName = (employee.jobDetails?.department || employee.department || '').toString().trim();
      
      if (empDeptName) {
        try {
          const departmentData = await Department.findOne({
            departmentName: { $regex: new RegExp(`^${empDeptName}$`, 'i') }
          }).lean();

          if (departmentData && departmentData.permissions) {
            permissions = departmentData.permissions;
          }
        } catch (deptError) {
          console.error("Error fetching department permissions:", deptError);
        }
      }

      const firstName = isActualEmployee 
        ? (employee.personalDetails?.firstName || '') 
        : (employee.name?.split(' ')[0] || employee.name || 'Employee');
      const lastName = isActualEmployee 
        ? (employee.personalDetails?.lastName || '') 
        : (employee.name?.split(' ').slice(1).join(' ') || '');
      const fullName = `${firstName} ${lastName}`.trim() || employee.name || 'Employee';
      const employeeIdVal = employee.employeeId || userDoc?.employeeId || 'N/A';
      const phoneVal = employee.personalDetails?.phone || employee.personalDetails?.contactNumber || userDoc?.phone || employee.phone || '';
      const emailVal = employee.personalDetails?.email || employee.email || userDoc?.email || '';
      const departmentVal = employee.jobDetails?.department || employee.department || userDoc?.department || 'General';
      const designationVal = employee.jobDetails?.designation || employee.designation || userDoc?.designation || 'Employee';
      const orgVal = employee.jobDetails?.organizationId || employee.jobDetails?.organization || employee.organization || userDoc?.organization || '';

      return NextResponse.json({
        user: {
          id: (userDoc?._id || employee._id).toString(),
          employeeRecordId: isActualEmployee ? employee._id.toString() : null,
          employeeId: employeeIdVal,
          name: fullName,
          email: emailVal,
          role: userRole,
          department: departmentVal,
          designation: designationVal,
          organization: orgVal,
          phone: phoneVal,
          permissions: permissions,
          modulePermissions: employee.modulePermissions || [],
          personalDetails: {
            firstName: firstName,
            lastName: lastName,
            phone: phoneVal,
            email: emailVal,
          },
        },
      });
    }

    // Handle attendance_only user
    if (userRole === 'attendance_only') {
      const employee = await Employee.findOne({ _id: id, sessionToken: token }).lean();

      if (!employee) {
        return NextResponse.json({ user: null, message: 'Session not found or invalid' }, { status: 200 });
      }

      return NextResponse.json({
        user: {
          id: employee._id.toString(),
          employeeId: employee.employeeId,
          role: 'attendance_only',
          permissions: ['attendance'],
        },
      });
    }

    // Handle Sales Team Users
    if (decoded.isSales) {
      const salesUser = await SalesUser.findOne({ _id: id, sessionToken: token }).lean();

      if (!salesUser) {
        return NextResponse.json({ user: null, message: 'Sales session not found or invalid' }, { status: 200 });
      }

      if (salesUser.status === 'Inactive') {
        return NextResponse.json({ user: null, message: 'Account suspended' }, { status: 403 });
      }

      return NextResponse.json({
        user: {
          id: salesUser._id.toString(),
          email: salesUser.email,
          role: salesUser.role,
          name: salesUser.name,
          isSales: true
        },
      });
    }

    return NextResponse.json({ message: 'Invalid role or department' }, { status: 400 });
  } catch (error) {
    console.error(`[${requestId}] Session fetch error:`, error);
    return NextResponse.json({
      message: 'Server error: ' + error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}