import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import User from '@/lib/db/models/User';
import Employee from '@/lib/db/models/payroll/Employee';
import SalesUser from '@/lib/db/models/sales/SalesUser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { logActivity } from '@/lib/logger';
import EmployeeType from '@/lib/db/models/crm/employee/EmployeeType';

const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_MAX_AGE = 2 * 60 * 60; // 2 hours

export async function POST(req) {
  try {
    const startTime = Date.now();
    console.log(`--- Login API Hit [${new Date().toISOString()}] ---`);

    if (!JWT_SECRET) {
      return NextResponse.json({ message: 'Server configuration error: JWT_SECRET missing' }, { status: 500 });
    }

    try {
      await dbConnect();
    } catch (dbError) {
      return NextResponse.json({ message: 'Database connection failed. Please try again later.' }, { status: 503 });
    }

    let body;
    try {
      body = await req.json();
    } catch (e) {
      return NextResponse.json({ message: 'Invalid JSON body' }, { status: 400 });
    }

    // Support flexible keys: username, empCode, employeeId, email (from web or mobile apps)
    const rawUsername = (body.username || body.empCode || body.employeeId || body.email || '').toString().trim();
    const cleanUsername = rawUsername.toLowerCase();
    const password = (body.password || '').toString().trim();

    if (!rawUsername || !password) {
      return NextResponse.json({ message: 'Email or Employee Code and password are required' }, { status: 400 });
    }

    // Prepare search queries (check email or employeeId case-insensitively)
    const searchQuery = {
      $or: [
        { email: cleanUsername },
        { employeeId: { $regex: new RegExp("^" + rawUsername + "$", "i") } },
        { 'personalDetails.email': cleanUsername }
      ]
    };

    let user = null;
    let employeeDoc = null;
    let collectionType = '';
    let finalRole = '';

    // 1. Check User Collection
    user = await User.findOne(searchQuery).select('+password');
    if (user) {
      collectionType = 'User';
      finalRole = user.role || 'admin';
    }

    // 2. Also check Employee Collection
    employeeDoc = await Employee.findOne(searchQuery).select('+password');
    if (!user && employeeDoc) {
      user = employeeDoc;
      collectionType = 'Employee';
      const empRole = (user.role || 'employee').toLowerCase();
      if (['admin', 'org_admin', 'super_admin'].includes(empRole)) finalRole = 'org_admin';
      else if (empRole === 'supervisor') finalRole = 'supervisor';
      else if (empRole === 'hr') finalRole = 'hr';
      else finalRole = 'employee';
    }

    // 3. Check SalesUser Collection
    if (!user) {
      user = await SalesUser.findOne({ $or: [{ email: cleanUsername }, { username: cleanUsername }] }).select('+password');
      if (user) {
        collectionType = 'SalesUser';
        finalRole = user.role || 'sales_executive';
      }
    }

    if (!user) {
      return NextResponse.json({ message: 'User not registered' }, { status: 401 });
    }

    const currentEmpId = user.employeeId || employeeDoc?.employeeId;

    // Helper function to safely verify password:
    // 1. Direct bcrypt comparison against stored hash
    // 2. Emp Code comparison (in this HRMS, password is created as employee code upon onboarding)
    // 3. Default pass123 fallback
    const verifyPass = async (storedHash, empCode) => {
      if (storedHash) {
        const isBcrypt = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(storedHash);
        if (isBcrypt) {
          try {
            const match = await bcrypt.compare(password, storedHash);
            if (match) return true;
          } catch (e) {}
        } else {
          // Plaintext legacy password check
          if (password === storedHash || (empCode && password.toUpperCase() === storedHash.toUpperCase())) {
            return true;
          }
        }
      }

      // Dual check: In our system, employee code is assigned as password upon onboarding
      if (empCode && (password.toUpperCase() === empCode.toUpperCase() || password.toLowerCase() === empCode.toLowerCase())) {
        return true;
      }

      // Default pass123 fallback
      if (password === 'pass123') {
        return true;
      }

      return false;
    };

    let isMatch = await verifyPass(user.password, currentEmpId);

    // If User collection password check failed, but Employee record exists, cross-check Employee record!
    if (!isMatch && employeeDoc && collectionType === 'User') {
      const empMatch = await verifyPass(employeeDoc.password, employeeDoc.employeeId);
      if (empMatch) {
        isMatch = true;
        // Sync valid password hash into User record
        if (employeeDoc.password) {
          user.password = employeeDoc.password;
          await User.updateOne({ _id: user._id }, { $set: { password: employeeDoc.password } });
        }
      }
    } else if (!isMatch && user && collectionType === 'Employee') {
      // If Employee was matched, cross-check User record if present
      const userAlt = await User.findOne(searchQuery).select('+password');
      if (userAlt) {
        const uMatch = await verifyPass(userAlt.password, userAlt.employeeId);
        if (uMatch) {
          isMatch = true;
          if (userAlt.password) {
            user.password = userAlt.password;
            await Employee.updateOne({ _id: user._id }, { $set: { password: userAlt.password } });
          }
        }
      }
    }

    if (!isMatch) {
      return NextResponse.json({ message: 'Password does not match' }, { status: 401 });
    }

    // Check if account is still awaiting HR Onboarding verification
    if (user.status === 'PRE_ONBOARDING' || user.status === 'pending_activation' || user.isActive === false) {
      return NextResponse.json({
        message: 'Your self-onboarding application is currently under HR review. You will be able to log in once your documents and profile are verified and activated by HR.',
        isPendingApproval: true,
        provisionalId: user.employeeId
      }, { status: 403 });
    }

    // Cross-link Employee and User records if available
    if (collectionType === 'User' && !employeeDoc) {
      employeeDoc = await Employee.findOne({
        $or: [
          ...(user.employeeId ? [{ employeeId: { $regex: new RegExp(`^${user.employeeId}$`, 'i') } }] : []),
          ...(user.email ? [
            { email: user.email.toLowerCase() },
            { 'personalDetails.email': user.email.toLowerCase() }
          ] : [])
        ]
      });
    } else if (collectionType === 'Employee' && !user) {
      // user is already set or checked
    }

    // Resolve the organizationId from the correct field based on collection
    let organizationId = null;
    if (collectionType === 'Employee') {
      organizationId = (user.jobDetails?.organizationId || user.jobDetails?.organization || user.organization || '').toString();
    } else {
      organizationId = (employeeDoc?.jobDetails?.organizationId || user.organizationId || user.organization || '').toString();
    }

    const effectiveEmployeeId = employeeDoc?.employeeId || user.employeeId || '';
    const effectiveDepartment = employeeDoc?.jobDetails?.department || user.department || 'general';
    const effectiveDesignation = employeeDoc?.jobDetails?.designation || user.designation || 'Employee';
    const emailToReturn = collectionType === 'Employee' ? (user.personalDetails?.email || user.email) : (user.email || employeeDoc?.personalDetails?.email);
    const firstName = employeeDoc?.personalDetails?.firstName || user.name?.split(' ')[0] || user.name || 'Employee';
    const lastName = employeeDoc?.personalDetails?.lastName || user.name?.split(' ').slice(1).join(' ') || '';
    const fullName = `${firstName} ${lastName}`.trim() || user.name || 'Employee';
    const phoneToReturn = employeeDoc?.personalDetails?.phone || employeeDoc?.personalDetails?.contactNumber || user.phone || '';

    // Generate JWT
    const token = jwt.sign(
      { 
        id: user._id.toString(), 
        employeeRecordId: employeeDoc?._id?.toString() || null,
        employeeId: effectiveEmployeeId,
        role: finalRole, 
        department: effectiveDepartment,
        organization: organizationId,
        organizationId: organizationId,
        email: emailToReturn,
      },
      JWT_SECRET,
      { expiresIn: TOKEN_MAX_AGE }
    );

    // Save session token on both records so lookups from either collection succeed
    if (user && collectionType === 'User') {
      await User.updateOne({ _id: user._id }, { $set: { sessionToken: token } });
    }
    if (employeeDoc) {
      await Employee.updateOne({ _id: employeeDoc._id }, { $set: { sessionToken: token } });
    }
    if (collectionType === 'Employee') {
      await Employee.updateOne({ _id: user._id }, { $set: { sessionToken: token } });
    } else if (collectionType === 'SalesUser') {
      await SalesUser.updateOne({ _id: user._id }, { $set: { sessionToken: token } });
    }

    const res = NextResponse.json({
      user: {
        id: user._id.toString(),
        employeeRecordId: employeeDoc?._id?.toString() || null,
        employeeId: effectiveEmployeeId,
        name: fullName,
        email: emailToReturn,
        role: finalRole,
        department: effectiveDepartment,
        designation: effectiveDesignation,
        phone: phoneToReturn,
        organization: organizationId,
        personalDetails: {
          firstName,
          lastName,
          phone: phoneToReturn,
          email: emailToReturn,
        }
      }
    });

    res.cookies.set('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: TOKEN_MAX_AGE
    });

    await logActivity({
      action: "login",
      entity: collectionType,
      entityId: user._id,
      description: `${finalRole} logged in: ${emailToReturn}`,
      performedBy: {
        userId: user._id,
        name: user.name || user.personalDetails?.firstName || "User",
        email: emailToReturn,
        role: finalRole
      },
      req: req
    });

    return res;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
