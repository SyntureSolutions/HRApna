import dbConnect from "@/lib/db/connect";
import LeaveApplication from "@/lib/db/models/payroll/LeaveApplication";
import Attendance from "@/lib/db/models/payroll/Attendance";
import LeaveLedger from "@/lib/db/models/payroll/LeaveLedger";
import Leave from "@/lib/db/models/payroll/Leave";
import Employee from "@/lib/db/models/payroll/Employee";
import mongoose from "mongoose";

const DEFAULT_USER_ID = new mongoose.Types.ObjectId("66e2f79f3b8d2e1f1a9d9c33");

/**
 * Automatically provisions default annual leave quotas for a new employee.
 * Credits 12 CL, 12 SL, and 15 EL to their LeaveLedger under 'Accrual'.
 */
export async function initializeEmployeeLeaves(employeeId) {
  await dbConnect();

  const employee = await Employee.findById(employeeId);
  if (!employee) throw new Error("Employee not found");

  const existingLedger = await LeaveLedger.findOne({ employeeId });
  if (existingLedger) {
    // Already initialized
    return;
  }

  const defaultQuotas = [
    { code: "Casual", days: 12, remarks: "Annual Casual Leave Quota Credit" },
    { code: "Sick", days: 12, remarks: "Annual Sick Leave Quota Credit" },
    { code: "Earned", days: 15, remarks: "Annual Earned Leave Quota Credit" }
  ];

  for (const q of defaultQuotas) {
    await LeaveLedger.create({
      employeeId: employee._id,
      leaveTypeCode: q.code,
      transactionType: "Accrual",
      days: q.days,
      balanceBefore: 0,
      balanceAfter: q.days,
      effectiveDate: new Date(),
      remarks: q.remarks
    });
  }
}

/**
 * Synchronizes an approved leave application:
 * 1. Debits the balance in LeaveLedger (if paid leave).
 * 2. Creates/updates Attendance records for all days in range to 'Leave'.
 * 3. Creates/updates monthly summaries in the Leave collection.
 */
export async function syncApprovedLeave(applicationId, approvedByUserId) {
  await dbConnect();

  const application = await LeaveApplication.findById(applicationId);
  if (!application) throw new Error("Leave application not found");

  const employee = await Employee.findById(application.employee);
  if (!employee) throw new Error("Employee not found");

  const startDate = new Date(application.startDate);
  const endDate = new Date(application.endDate);

  // Normalize dates to start of day
  startDate.setHours(0, 0, 0, 0);
  endDate.setHours(0, 0, 0, 0);

  const isPaidLeave = application.leaveType !== "LWP" && application.leaveType !== "Other";

  // 1. Leave Ledger Debit
  if (isPaidLeave) {
    const latestLedger = await LeaveLedger.findOne({
      employeeId: employee._id,
      leaveTypeCode: application.leaveType
    }).sort({ effectiveDate: -1, createdAt: -1 });

    const currentBalance = latestLedger ? latestLedger.balanceAfter : 0;

    await LeaveLedger.create({
      employeeId: employee._id,
      leaveTypeCode: application.leaveType,
      transactionType: "Debit",
      days: application.totalDays,
      balanceBefore: currentBalance,
      balanceAfter: currentBalance - application.totalDays,
      referenceId: application._id,
      effectiveDate: new Date(),
      remarks: `Leave Approved: ${application.reason}`
    });
  }

  // Deduct compOffBalance on employee schema if compensatory leave
  if (application.leaveType === "Compensatory" && employee.compOffBalance >= application.totalDays) {
    employee.compOffBalance -= application.totalDays;
    await employee.save();
  }

  // 2. Attendance Updating
  let d = new Date(startDate);
  while (d <= endDate) {
    const startOfDay = new Date(d);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(d);
    endOfDay.setHours(23, 59, 59, 999);

    await Attendance.findOneAndUpdate(
      {
        employee: employee._id,
        date: { $gte: startOfDay, $lte: endOfDay }
      },
      {
        $set: {
          employee: employee._id,
          date: startOfDay,
          status: "Leave",
          leaveType: application.leaveType,
          notes: `Approved Leave Application: ${application.reason}`
        }
      },
      { upsert: true, new: true }
    );

    d.setDate(d.getDate() + 1);
  }

  // 3. Sync with monthly Leave summary
  const month = startDate.getMonth() + 1;
  const year = startDate.getFullYear();

  let monthlySummary = await Leave.findOne({
    employeeId: employee._id,
    month,
    year
  });

  if (!monthlySummary) {
    monthlySummary = new Leave({
      employeeId: employee._id,
      employeeCode: employee.employeeId || "EMP",
      employeeName: `${employee.personalDetails?.firstName || ""} ${employee.personalDetails?.lastName || ""}`.trim() || "Employee",
      organizationType: employee.organizationType || "company",
      organizationId: employee.jobDetails?.organizationId || null,
      department: employee.jobDetails?.department || "General",
      month,
      year,
      leaves: []
    });
  }

  // Generate daily entries for summary
  let currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    const dateString = currentDate.toISOString().split("T")[0];
    const exists = monthlySummary.leaves.some(l => 
      new Date(l.date).toISOString().split("T")[0] === dateString
    );

    if (!exists) {
      monthlySummary.leaves.push({
        date: new Date(currentDate),
        leaveType: isPaidLeave ? "Paid" : "Unpaid",
        reason: application.reason || application.leaveType,
        approvedBy: approvedByUserId || DEFAULT_USER_ID,
        approvedAt: new Date()
      });
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }

  await monthlySummary.save();
  await monthlySummary.updateAnnualBalance();
}

/**
 * Reverts an approved leave application (restoring ledger balance and attendance records).
 */
export async function revertApprovedLeave(applicationId, performedByUserId) {
  await dbConnect();

  const application = await LeaveApplication.findById(applicationId);
  if (!application) throw new Error("Leave application not found");

  const employee = await Employee.findById(application.employee);
  if (!employee) throw new Error("Employee not found");

  const startDate = new Date(application.startDate);
  const endDate = new Date(application.endDate);

  startDate.setHours(0, 0, 0, 0);
  endDate.setHours(23, 59, 59, 999);

  const isPaidLeave = application.leaveType !== "LWP" && application.leaveType !== "Other";

  // 1. Leave Ledger Refund
  if (isPaidLeave) {
    const latestLedger = await LeaveLedger.findOne({
      employeeId: employee._id,
      leaveTypeCode: application.leaveType
    }).sort({ effectiveDate: -1, createdAt: -1 });

    const currentBalance = latestLedger ? latestLedger.balanceAfter : 0;

    await LeaveLedger.create({
      employeeId: employee._id,
      leaveTypeCode: application.leaveType,
      transactionType: "Adjustment",
      days: application.totalDays,
      balanceBefore: currentBalance,
      balanceAfter: currentBalance + application.totalDays,
      referenceId: application._id,
      effectiveDate: new Date(),
      remarks: `Leave Rejected/Cancelled (Refund): ${application.reason}`
    });
  }

  // Restore compOffBalance for Compensatory leaves
  if (application.leaveType === "Compensatory") {
    employee.compOffBalance += application.totalDays;
    await employee.save();
  }

  // 2. Attendance Reversion (Mark back as Absent or remove)
  await Attendance.updateMany(
    {
      employee: employee._id,
      date: { $gte: startDate, $lte: endDate },
      status: "Leave",
      leaveType: application.leaveType
    },
    {
      $set: { status: "Absent", leaveType: null, notes: "Leave Rejected/Cancelled" }
    }
  );

  // 3. Remove from monthly summary (Leave model)
  const month = startDate.getMonth() + 1;
  const year = startDate.getFullYear();

  let monthlySummary = await Leave.findOne({
    employeeId: employee._id,
    month,
    year
  });

  if (monthlySummary) {
    const startStr = startDate.toISOString().split("T")[0];
    const endStr = endDate.toISOString().split("T")[0];

    monthlySummary.leaves = monthlySummary.leaves.filter(l => {
      const dateStr = new Date(l.date).toISOString().split("T")[0];
      return dateStr < startStr || dateStr > endStr;
    });

    await monthlySummary.save();
    await monthlySummary.updateAnnualBalance();
  }
}
