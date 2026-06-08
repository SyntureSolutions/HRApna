import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import mongoose from "mongoose";
import Employee from "@/lib/db/models/payroll/Employee";
import Attendance from "@/lib/db/models/payroll/Attendance";
import LeaveApplication from "@/lib/db/models/payroll/LeaveApplication";
import OvertimeRequest from "@/lib/db/models/payroll/OvertimeRequest";
import PerformanceGoal from "@/lib/db/models/talent/PerformanceGoal";

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const organizationId = searchParams.get("organizationId");
    const employeeIdFilter = searchParams.get("employeeId");

    // Common filter
    const orgFilter = organizationId ? { "jobDetails.organizationId": new mongoose.Types.ObjectId(organizationId) } : {};
    
    // Extract employee IDs for subsequent queries if org filter applies
    let employeeIds = [];
    if (organizationId) {
      const emps = await Employee.find(orgFilter).select("_id");
      employeeIds = emps.map(e => e._id);
    }

    // 1. Department Headcount (Active Employees)
    const activeEmployeesFilter = { status: "Active", ...orgFilter };
    if (employeeIdFilter) {
      activeEmployeesFilter._id = new mongoose.Types.ObjectId(employeeIdFilter);
    }
    
    const departmentHeadcount = await Employee.aggregate([
      { $match: activeEmployeesFilter },
      {
        $group: {
          _id: "$jobDetails.department",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Format department data
    const deptLabels = [];
    const deptData = [];
    departmentHeadcount.forEach(d => {
      deptLabels.push(d._id || "Unassigned");
      deptData.push(d.count);
    });

    // 2. Attendance Summary (Current Month)
    const date = new Date();
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

    const attFilter = { date: { $gte: firstDay, $lte: lastDay } };
    if (employeeIdFilter) {
      attFilter.employee = new mongoose.Types.ObjectId(employeeIdFilter);
    } else if (organizationId) {
      attFilter.employee = { $in: employeeIds };
    }

    const attendanceStats = await Attendance.aggregate([
      { $match: attFilter },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    const attendanceBreakdown = {
      Present: 0,
      Absent: 0,
      Leave: 0,
      Weekend: 0,
      Holiday: 0
    };

    attendanceStats.forEach(stat => {
      if (attendanceBreakdown[stat._id] !== undefined) {
        attendanceBreakdown[stat._id] = stat.count;
      } else {
        // Group any other statuses into present if it contains 'Present' etc.
        attendanceBreakdown.Present += stat.count;
      }
    });

    // 3. Leave Distribution (Current Year, Approved)
    const yearStart = new Date(date.getFullYear(), 0, 1);
    const leaveFilter = { status: "Approved", startDate: { $gte: yearStart } };
    if (employeeIdFilter) {
      leaveFilter.employee = new mongoose.Types.ObjectId(employeeIdFilter);
    } else if (organizationId) {
      leaveFilter.employee = { $in: employeeIds };
    }

    const leaveStats = await LeaveApplication.aggregate([
      { $match: leaveFilter },
      {
        $group: {
          _id: "$leaveType",
          count: { $sum: "$totalDays" }
        }
      }
    ]);

    const leaveLabels = [];
    const leaveDataArr = [];
    leaveStats.forEach(l => {
      leaveLabels.push(l._id || "Other");
      leaveDataArr.push(l.count);
    });

    // 4. Overtime Trends (Last 6 Months, Approved)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const overtimeFilter = { status: "Approved", date: { $gte: sixMonthsAgo } };
    if (employeeIdFilter) {
      overtimeFilter.employee = new mongoose.Types.ObjectId(employeeIdFilter);
    } else if (organizationId) {
      overtimeFilter.employee = { $in: employeeIds };
    }

    const overtimeStats = await OvertimeRequest.aggregate([
      { $match: overtimeFilter },
      {
        $group: {
          _id: { month: { $month: "$date" }, year: { $year: "$date" } },
          totalHours: { $sum: "$hours" }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    // Fill in blanks for the last 6 months
    const otLabels = [];
    const otData = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const m = d.getMonth() + 1; // 1-12
      const y = d.getFullYear();
      otLabels.push(`${monthNames[m - 1]} ${y}`);
      
      const record = overtimeStats.find(s => s._id.month === m && s._id.year === y);
      otData.push(record ? record.totalHours : 0);
    }

    // 5. Performance Goals Status
    const perfFilter = {};
    if (employeeIdFilter) {
      perfFilter.employee = new mongoose.Types.ObjectId(employeeIdFilter);
    } else if (organizationId) {
      perfFilter.employee = { $in: employeeIds };
    }

    const perfStats = await PerformanceGoal.aggregate([
      { $match: perfFilter },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    const perfBreakdown = {
      "Not Started": 0,
      "In Progress": 0,
      "Completed": 0,
      "On Hold": 0,
      "Cancelled": 0
    };

    perfStats.forEach(stat => {
      if (perfBreakdown[stat._id] !== undefined) {
        perfBreakdown[stat._id] = stat.count;
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        departments: {
          labels: deptLabels,
          data: deptData
        },
        attendance: {
          labels: Object.keys(attendanceBreakdown),
          data: Object.values(attendanceBreakdown)
        },
        leaves: {
          labels: leaveLabels,
          data: leaveDataArr
        },
        overtime: {
          labels: otLabels,
          data: otData
        },
        performance: {
          labels: Object.keys(perfBreakdown),
          data: Object.values(perfBreakdown)
        }
      }
    });

  } catch (error) {
    console.error("Analytics Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
