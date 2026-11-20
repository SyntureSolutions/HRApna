import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import dbConnect from "@/lib/db/connect";
import Attendance from "@/lib/db/models/payroll/Attendance";
import AttendanceThreshold from "@/lib/db/models/payroll/AttendanceThreshold";
import Notification from "@/lib/db/models/notifications/NotificationConfig";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import mongoose from "mongoose";
import { sendAttendanceThresholdNotification } from "@/utils/notifications";


// Helper to resolve User ID / employeeId code to Employee model _id
async function resolveEmployeeId(rawId) {
  if (!rawId) return null;
  try {
    if (mongoose.Types.ObjectId.isValid(rawId)) {
      const directEmp = await Employee.findById(rawId).select('_id');
      if (directEmp) return directEmp._id;

      const userDoc = await User.findById(rawId).select('employeeId email');
      if (userDoc) {
        const empDoc = await Employee.findOne({
          $or: [
            ...(userDoc.employeeId ? [{ employeeId: userDoc.employeeId }] : []),
            ...(userDoc.email ? [{ email: userDoc.email }, { 'personalDetails.email': userDoc.email }] : [])
          ]
        }).select('_id');
        if (empDoc) return empDoc._id;
      }
    }

    const empByCode = await Employee.findOne({
      $or: [
        { employeeId: rawId },
        { email: rawId },
        { 'personalDetails.email': rawId }
      ]
    }).select('_id');
    if (empByCode) return empByCode._id;
  } catch (err) {
    console.warn("Error in resolveEmployeeId:", err.message);
  }
  return rawId;
}

// Function to check and notify attendance thresholds
async function checkAttendanceThresholds(date) {
  try {
    console.log("🔍 Checking attendance thresholds for date:", date);

    // Get all active thresholds
    const thresholds = await AttendanceThreshold.find({ isActive: true })
      .populate('criteria.organizationId', 'name')
      .populate('criteria.categoryId', 'employeeCategory');
    console.log(`ℹ️ Found ${thresholds.length} active attendance thresholds`);
    if (thresholds.length === 0) {
      console.log("ℹ️ No active attendance thresholds found");
      return;
    }

    // Get attendance records for the date
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const attendanceRecords = await Attendance.find({
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ['Present', 'On Leave'] } // Count present and on leave as active
    }).populate({
      path: 'employee',
      select: 'jobDetails',
      populate: [
        { path: 'jobDetails.categoryId', select: 'employeeCategory' },
        // { path: 'subCategoryId', select: 'employeeSubCategory' }, // Removed: Not in schema
        { path: 'jobDetails.organizationId', select: 'name' }
      ]
    });

    // Group attendance by organization, employee type, and subtype
    const attendanceCount = {};

    attendanceRecords.forEach(record => {
      const employee = record.employee;
      if (!employee) return;

      const orgId = employee.jobDetails?.organizationId?._id?.toString();
      // Updated to access categoryId from jobDetails
      const employeeType = employee.jobDetails?.categoryId?.employeeCategory || employee.jobDetails?.employeeType || 'Unknown';

      // subCategoryId is not in schema currently, so defaulting to null/unknown behavior
      const subType = null;

      const key = `${orgId}-${employeeType}-${subType || 'null'}`;

      if (!attendanceCount[key]) {
        attendanceCount[key] = {
          organizationId: orgId,
          organizationName: employee.jobDetails?.organizationId?.name || 'Unknown',
          employeeType,
          subType,
          count: 0
        };
      }
      attendanceCount[key].count++;
    });

    console.log("📊 Attendance count by category:", attendanceCount);

    // Check each threshold
    for (const threshold of thresholds) {
      if (!threshold.criteria || threshold.criteria.length === 0) continue;

      let currentTotalCount = 0;
      let breakdown = [];
      let involvedOrgs = new Set();
      let involvedCategories = new Set();

      for (const criterion of threshold.criteria) {
        if (!criterion.organizationId) continue;

        const orgId = criterion.organizationId._id.toString();
        const categoryName = criterion.categoryId?.employeeCategory || 'Unknown';
        const subType = criterion.subType;

        involvedOrgs.add(criterion.organizationId.name);
        involvedCategories.add(categoryName);

        // Sum counts for this specific criterion
        if (subType) {
          const key = `${orgId}-${categoryName}-${subType}`;
          currentTotalCount += attendanceCount[key]?.count || 0;
        } else {
          // Match all subtypes for this org+category
          const prefix = `${orgId}-${categoryName}-`;
          Object.keys(attendanceCount).forEach(k => {
            if (k.startsWith(prefix)) {
              currentTotalCount += attendanceCount[k].count;
            }
          });
        }

        breakdown.push(`${criterion.organizationId.name} - ${categoryName}${subType ? ` (${subType})` : ''}`);
      }

      console.log(`🔍 Checking threshold: Total ${currentTotalCount} vs Limit ${threshold.threshold}`);

      if (currentTotalCount > threshold.threshold) {
        const groupName = [...involvedCategories].join(', ');
        const orgName = [...involvedOrgs].join(', ');

        console.log(`🚨 Threshold exceeded! Count: ${currentTotalCount}, Limit: ${threshold.threshold}`);

        // Create notification in database
        const notification = new Notification({
          type: 'threshold-exceeded',
          title: `Attendance Threshold Exceeded: ${groupName}`,
          message: `Combined count for ${breakdown.join(', ')} exceeded limit of ${threshold.threshold} (current: ${currentTotalCount})`,
          priority: 'high',
          read: false,

          // Assign to the first organization in the criteria as "primary"
          organization: threshold.criteria[0].organizationId._id,

          details: {
            categoryName: groupName,
            organization: orgName,
            currentCount: currentTotalCount,
            threshold: threshold.threshold,
            exceededBy: currentTotalCount - threshold.threshold,
            date
          }
        });

        await notification.save();
        console.log('✅ Threshold exceeded notification saved to database');

        // Send email notification
        try {
          await sendAttendanceThresholdNotification({
            employeeType: groupName,
            organization: orgName,
            currentCount: currentTotalCount,
            threshold: threshold.threshold,
            date
          });

          notification.emailSent = true;
          notification.emailRecipient = process.env.ATTENDANCE_THRESHOLD_EMAIL || process.env.SMTP_USER;
          await notification.save();
        } catch (emailError) {
          console.error('❌ Failed to send email notification:', emailError);
        }
      }
    }

  } catch (error) {
    console.error("❌ Error checking attendance thresholds:", error);
    // Don't throw error to avoid breaking attendance creation
  }
}

export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const organizationId = searchParams.get("organizationId");
    const employeeId = searchParams.get("employeeId");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 100;
    const skip = (page - 1) * limit;

    let filter = {};

    // Server-side security checks
    const authToken = request.cookies.get('authToken')?.value;
    if (authToken) {
      try {
        const decoded = jwt.verify(authToken, process.env.JWT_SECRET || 'fallback_secret_key_change_me');
        if ((decoded.role === 'hr' || decoded.role === 'org_admin') && decoded.organization) {
          // HR and Org Admin can only see their organization's attendance
          const orgEmployees = await Employee.find({
            $or: [
              { 'jobDetails.organizationId': decoded.organization },
              { 'jobDetails.organization': { $regex: new RegExp("^" + decoded.organization + "$", "i") } }
            ]
          }).distinct('_id');
          filter.employee = { $in: orgEmployees };
        } else if (decoded.role === 'supervisor') {
          // Supervisor can only see attendance of employees under them
          const supervisees = await Employee.find({
            $or: [
              { "attendanceApproval.shift1Supervisor": decoded.id },
              { "attendanceApproval.shift2Supervisor": decoded.id },
              { "jobDetails.reportingManager": decoded.id },
              { "jobDetails.supervisorId": decoded.id }
            ]
          }).distinct('_id');
          filter.employee = { $in: supervisees };
        } else if (decoded.role === 'employee') {
          // Employee can only see their own attendance
          const emp = await Employee.findOne({
            $or: [
              { _id: decoded.id },
              { employeeId: decoded.id },
              { 'personalDetails.email': decoded.email }
            ]
          }).select('_id');
          if (emp) {
            filter.employee = emp._id;
          } else {
            filter.employee = decoded.id; // Fallback
          }
        }
      } catch (err) {
        console.error("JWT verification failed in attendance route", err);
      }
    }

    // Date filtering - support both single date and date range
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      filter.date = {
        $gte: startOfDay,
        $lte: endOfDay,
      };
    } else if (startDate && endDate) {
      // Date range filtering for monthly view
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    } else if (startDate) {
      filter.date = { $gte: new Date(startDate) };
    } else if (endDate) {
      filter.date = { $lte: new Date(endDate) };
    }

    // Employee filtering
    if (employeeId) {
      const resolved = await resolveEmployeeId(employeeId);
      filter.employee = { $in: [resolved, employeeId] };
    }

    // Status filtering
    if (status) {
      filter.status = status;
    }

    // Fetch attendance with proper population
    let attendance = await Attendance.find(filter)
      .populate({
        path: "employee",
        select: "employeeId personalDetails jobDetails",
        populate: {
          path: "jobDetails.organizationId",
          select: "name",
        },
      })
      .populate("proxyDetails.markedBy", "name")
      .populate("proxyDetails.approvedBy", "name")
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    // Filter by organization if provided (after population)
    if (organizationId) {
      attendance = attendance.filter((record) => {
        const empOrgId = record.employee?.jobDetails?.organizationId?._id?.toString();
        return empOrgId === organizationId;
      });
    }

    const total = await Attendance.countDocuments(filter);

    return NextResponse.json({
      success: true,
      attendance,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching attendance:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const {
      employee,
      date,
      checkIn,
      checkOut,
      status,
      isProxy,
      proxyDetails,
      overtimeHours,
      notes,
      location, // { coordinates: [lng, lat], accuracy }
      ipAddress,
      deviceId,
      attendanceMethod = 'Web' // Default
    } = body;

    // Validate required fields
    if (!employee || !date || !status) {
      return NextResponse.json(
        { success: false, error: "Employee, date, and status are required" },
        { status: 400 }
      );
    }

    const targetEmployee = await resolveEmployeeId(employee);

    // Check for existing attendance on the same date
    const attendanceDate = new Date(date);
    const startOfDay = new Date(attendanceDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(attendanceDate);
    endOfDay.setHours(23, 59, 59, 999);

    const existingAttendance = await Attendance.findOne({
      employee: { $in: [targetEmployee, employee] },
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    });

    if (existingAttendance) {
      return NextResponse.json(
        {
          success: false,
          error: "Punch in already complete for today",
        },
        { status: 400 }
      );
    }

    // --- GEOFENCING LOGIC ---
    let isGeofenceVerified = true;
    let distanceFromOffice = null;
    let verificationFailureReason = null;
    let attendanceStatus = status;
    
    // Look up the employee's organization
    const empRecord = await Employee.findById(targetEmployee).populate('jobDetails.organizationId');
    if (empRecord && empRecord.jobDetails?.organizationId) {
      const org = empRecord.jobDetails.organizationId;
      if (org.location?.isGeofencingEnabled) {
        if (!location || !location.coordinates || location.coordinates[0] === 0) {
          return NextResponse.json({ success: false, error: "Location is required for geofencing. Please allow location access." }, { status: 400 });
        }
        
        const empLng = location.coordinates[0];
        const empLat = location.coordinates[1];
        const orgLat = org.location.lat;
        const orgLng = org.location.lng;
        const maxRadius = org.location.radius || 50;

        // Haversine formula
        const R = 6371e3; // Earth radius in meters
        const φ1 = empLat * Math.PI / 180;
        const φ2 = orgLat * Math.PI / 180;
        const Δφ = (orgLat - empLat) * Math.PI / 180;
        const Δλ = (orgLng - empLng) * Math.PI / 180;

        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        distanceFromOffice = Math.round(R * c);

        if (distanceFromOffice > maxRadius) {
          return NextResponse.json({ success: false, error: `Punch Rejected: You are ${distanceFromOffice}m away from the office. You must be within ${maxRadius}m.` }, { status: 400 });
        }
      }
    }
    // --- GEOFENCING LOGIC END ---

    // Calculate total hours if both checkIn and checkOut are provided
    let totalHours = 0;
    if (checkIn && checkOut) {
      const checkInTime = new Date(checkIn);
      const checkOutTime = new Date(checkOut);
      const diffMs = checkOutTime - checkInTime;
      totalHours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));
    }

    // Create attendance record
    const attendance = await Attendance.create({
      employee: targetEmployee,
      date: attendanceDate,
      checkIn: checkIn ? new Date(checkIn) : null,
      checkOut: checkOut ? new Date(checkOut) : null,
      totalHours,
      status: attendanceStatus,
      isProxy: isProxy || false,
      proxyDetails: isProxy ? proxyDetails : undefined,
      overtimeHours: overtimeHours || 0,
      notes,
      location: {
        type: 'Point',
        coordinates: location?.coordinates || [0, 0],
        accuracy: location?.accuracy
      },
      attendanceMethod,
      distanceFromOffice,
      isGeofenceVerified,
      verificationFailureReason,
      ipAddress,
      deviceId,
    });

    // Populate employee details before returning
    await attendance.populate({
      path: "employee",
      select: "employeeId personalDetails jobDetails",
      populate: {
        path: "jobDetails.organizationId",
        select: "name",
      },
    });

    // Check attendance thresholds asynchronously (don't wait for completion)
    checkAttendanceThresholds(attendanceDate).catch(error => {
      console.error("Error in threshold check:", error);
    });

    return NextResponse.json({
      success: true,
      attendance,
    });
  } catch (error) {
    console.error("Error creating attendance:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const {
      employee,
      date,
      checkIn,
      checkOut,
      status,
      overtimeHours,
      notes,
      location,
    } = body;

    if (!employee || !date) {
      return NextResponse.json(
        { success: false, error: "Employee and date are required" },
        { status: 400 }
      );
    }

    // --- GEOFENCING LOGIC FOR PUT ---
    let distanceFromOffice = null;
    const empRecord = await Employee.findById(employee).populate('jobDetails.organizationId');
    if (empRecord && empRecord.jobDetails?.organizationId) {
      const org = empRecord.jobDetails.organizationId;
      if (org.location?.isGeofencingEnabled) {
        if (!location || !location.coordinates || location.coordinates[0] === 0) {
          return NextResponse.json({ success: false, error: "Location is required for geofencing. Please allow location access." }, { status: 400 });
        }
        
        const empLng = location.coordinates[0];
        const empLat = location.coordinates[1];
        const orgLat = org.location.lat;
        const orgLng = org.location.lng;
        const maxRadius = org.location.radius || 50;

        // Haversine formula
        const R = 6371e3; // Earth radius in meters
        const φ1 = empLat * Math.PI / 180;
        const φ2 = orgLat * Math.PI / 180;
        const Δφ = (orgLat - empLat) * Math.PI / 180;
        const Δλ = (orgLng - empLng) * Math.PI / 180;

        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        distanceFromOffice = Math.round(R * c);

        if (distanceFromOffice > maxRadius) {
          return NextResponse.json({ success: false, error: `Punch Rejected: You are ${distanceFromOffice}m away from the office. You must be within ${maxRadius}m.` }, { status: 400 });
        }
      }
    }
    // --- GEOFENCING LOGIC END ---

    // Find attendance record for the date
    const attendanceDate = new Date(date);
    const startOfDay = new Date(attendanceDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(attendanceDate);
    endOfDay.setHours(23, 59, 59, 999);

    let updatedAttendance;

    const targetEmployee = await resolveEmployeeId(employee);

    // Check if this is a check-out update
    if (checkOut) {
      const existingRecord = await Attendance.findOne({
        employee: { $in: [targetEmployee, employee] },
        date: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      });

      if (existingRecord && existingRecord.checkIn) {
        // Calculate total hours
        const checkInTime = new Date(existingRecord.checkIn);
        const checkOutTime = new Date(checkOut);
        const diffMs = checkOutTime - checkInTime;
        const totalHours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));

        let calculatedStatus = status || "Present";
        let calculatedDayType = "Full";

        if (totalHours < 8) {
          calculatedStatus = "Half-day";
          calculatedDayType = "Half";
        } else {
          calculatedStatus = "Present";
          calculatedDayType = "Full";
        }

        updatedAttendance = await Attendance.findOneAndUpdate(
          {
            employee: { $in: [targetEmployee, employee] },
            date: { $gte: startOfDay, $lte: endOfDay },
          },
          {
            $set: {
              checkOut: checkOutTime,
              totalHours: totalHours,
              status: calculatedStatus,
              dayType: calculatedDayType,
            },
          },
          { new: true }
        );
      }
    } else {
      // Regular update
      const updateData = {};
      if (checkIn) updateData.checkIn = new Date(checkIn);
      if (status) updateData.status = status;
      if (overtimeHours !== undefined) updateData.overtimeHours = overtimeHours;
      if (notes !== undefined) updateData.notes = notes;
      if (location) updateData.location = location;

      // Recalculate total hours if both times are present
      const existingRecord = await Attendance.findOne({
        employee,
        date: { $gte: startOfDay, $lte: endOfDay },
      });

      if (existingRecord) {
        const newCheckIn = checkIn ? new Date(checkIn) : existingRecord.checkIn;
        const newCheckOut = existingRecord.checkOut;

        if (newCheckIn && newCheckOut) {
          const diffMs = new Date(newCheckOut) - new Date(newCheckIn);
          const totalHours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));
          updateData.totalHours = totalHours;

          if (totalHours < 8) {
            updateData.status = "Half-day";
            updateData.dayType = "Half";
          } else {
            updateData.status = "Present";
            updateData.dayType = "Full";
          }
        }
      }

      updatedAttendance = await Attendance.findOneAndUpdate(
        {
          employee,
          date: { $gte: startOfDay, $lte: endOfDay },
        },
        { $set: updateData },
        { new: true }
      );
    }

    if (!updatedAttendance) {
      return NextResponse.json(
        { success: false, error: "Attendance record not found" },
        { status: 404 }
      );
    }

    // Populate employee details
    await updatedAttendance.populate({
      path: "employee",
      select: "employeeId personalDetails jobDetails",
      populate: {
        path: "jobDetails.organizationId",
        select: "name",
      },
    });

    return NextResponse.json({
      success: true,
      attendance: updatedAttendance,
    });
  } catch (error) {
    console.error("Error updating attendance:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Attendance ID is required" },
        { status: 400 }
      );
    }

    const deletedAttendance = await Attendance.findByIdAndDelete(id);

    if (!deletedAttendance) {
      return NextResponse.json(
        { success: false, error: "Attendance record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Attendance record deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting attendance:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}