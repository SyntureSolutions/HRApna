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

    const username = (body.username || '').toString().trim().toLowerCase();
    const password = (body.password || '').toString().trim();

    if (!username || !password) {
      return NextResponse.json({ message: 'Email and password are required' }, { status: 400 });
    }

    // Prepare search queries (check email or employeeId)
    const searchQuery = {
      $or: [
        { email: username },
        { employeeId: { $regex: new RegExp("^" + username + "$", "i") } },
        { 'personalDetails.email': username }
      ]
    };

    let user = null;
    let collectionType = '';
    let finalRole = '';

    // 1. Check User Collection (Admin, Org Admin, etc)
    user = await User.findOne(searchQuery).select('+password');
    if (user) {
      collectionType = 'User';
      finalRole = user.role || 'admin';
    }

    // 2. Check Employee Collection
    if (!user) {
      user = await Employee.findOne(searchQuery).select('+password');
      if (user) {
        collectionType = 'Employee';
        // Use the role field directly from the Employee document
        const empRole = (user.role || 'employee').toLowerCase();
        if (['admin', 'org_admin', 'super_admin'].includes(empRole)) finalRole = 'org_admin';
        else if (empRole === 'supervisor') finalRole = 'supervisor';
        else if (empRole === 'hr') finalRole = 'hr';
        else finalRole = 'employee';
      }
    }

    // 3. Check SalesUser Collection
    if (!user) {
      user = await SalesUser.findOne({ $or: [{ email: username }, { username: username }] }).select('+password');
      if (user) {
        collectionType = 'SalesUser';
        finalRole = user.role || 'sales_executive';
      }
    }

    if (!user) {
      return NextResponse.json({ message: 'User not registered' }, { status: 401 });
    }

    // Check Password
    const passwordHash = user.password;
    if (!passwordHash) {
      return NextResponse.json({ message: 'Account has no password set' }, { status: 500 });
    }

    const isMatch = await bcrypt.compare(password, passwordHash);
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

    // Resolve the organizationId from the correct field based on collection
    let organizationId = null;
    if (collectionType === 'Employee') {
      organizationId = (user.jobDetails?.organizationId || user.jobDetails?.organization || user.organization || '').toString();
    } else {
      organizationId = (user.organizationId || user.organization || '').toString();
    }

    // Generate JWT
    const token = jwt.sign(
      { 
        id: user._id.toString(), 
        role: finalRole, 
        department: collectionType === 'Employee' ? (user.jobDetails?.department || 'general') : (user.department || 'general'),
        organization: organizationId,
        organizationId: organizationId,
      },
      JWT_SECRET,
      { expiresIn: TOKEN_MAX_AGE }
    );

    // Save session token
    if (collectionType === 'User') {
      await User.updateOne({ _id: user._id }, { $set: { sessionToken: token } });
    } else if (collectionType === 'Employee') {
      await Employee.updateOne({ _id: user._id }, { $set: { sessionToken: token } });
    } else {
      await SalesUser.updateOne({ _id: user._id }, { $set: { sessionToken: token } });
    }

    const emailToReturn = collectionType === 'Employee' ? (user.personalDetails?.email || user.email) : user.email;

    const res = NextResponse.json({
      user: {
        id: user._id.toString(),
        email: emailToReturn,
        role: finalRole,
        department: user.department || 'general',
        organization: user.organization,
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
