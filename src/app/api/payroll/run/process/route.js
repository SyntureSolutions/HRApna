import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';
import Attendance from '@/lib/db/models/payroll/Attendance';
import Payslip from '@/lib/db/models/payroll/Payslip';
import PayrollRun from '@/lib/db/models/payroll/PayrollRun';
import Reimbursement from '@/lib/db/models/payroll/Reimbursement';

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { runId, month, year, orgId, generatedBy } = body;

    if (!runId || !month || !year || !orgId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const payrollRun = await PayrollRun.findOne({ runId });
    if (!payrollRun) {
      return NextResponse.json({ error: "Payroll run not found" }, { status: 404 });
    }

    if (payrollRun.status === 'Processed' || payrollRun.status === 'Completed') {
      return NextResponse.json({ error: "Payroll run is already processed" }, { status: 400 });
    }

    // 1. Fetch Employees
    const employees = await Employee.find({ "jobDetails.organizationId": orgId, status: "Active" });

    // Calculate dates
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);
    const totalDaysInMonth = getDaysInMonth(year, month);

    // Fetch Reimbursements
    const approvedReimbursements = await Reimbursement.find({ status: 'Approved' }).lean();
    const reimbursementMap = new Map();
    approvedReimbursements.forEach(r => {
      const empId = r.employee.toString();
      if (!reimbursementMap.has(empId)) reimbursementMap.set(empId, []);
      reimbursementMap.get(empId).push(r);
    });

    const generatedPayslips = [];

    for (const emp of employees) {
      // 2. Determine Salary Structure from CTC
      const ctc = emp.monthlyCTC || 0;
      let basic = 0;
      let hra = 0;
      let fixedAllow = 0;

      if (ctc > 0) {
        basic = ctc * 0.40;
        hra = ctc * 0.20;
        fixedAllow = ctc * 0.40;
      } else if (emp.payslipStructure?.basicSalary) {
        basic = emp.payslipStructure.basicSalary;
        fixedAllow = emp.payslipStructure.totalEarnings - basic;
        if (fixedAllow < 0) fixedAllow = 0;
      }

      const grossSalary = basic + hra + fixedAllow;

      // 3. Fetch Attendance
      const attendanceRecords = await Attendance.find({
        employee: emp._id,
        date: { $gte: startDate, $lte: endDate }
      });

      let presentDays = 0;
      let absentDays = 0;
      let paidLeaveDays = 0;

      attendanceRecords.forEach(record => {
        if (record.status === 'Present') presentDays++;
        else if (record.status === 'Absent') absentDays++;
        else if (record.status === 'Leave' || record.status === 'On Leave') paidLeaveDays++;
        // Note: Weekends/Holidays should ideally be counted. In MVP, we deduce LOP strictly from explicitly marked Absents.
      });

      // Simple MVP Assumption: Any day not Present or Paid Leave or Weekend could be LOP.
      // But we will strictly use the 'Absent' status count for LOP to avoid punishing missing records.
      const lopDays = absentDays;

      // 4. Calculate Deductions & Net Salary
      const perDaySalary = grossSalary / totalDaysInMonth;
      const lopDeduction = Number((perDaySalary * lopDays).toFixed(2));

      // Get Reimbursements
      const empReimbursements = reimbursementMap.get(emp._id.toString()) || [];
      const totalReimbAmount = empReimbursements.reduce((sum, r) => sum + r.amount, 0);

      // Note: Reimbursments shouldn't typically be subject to LOP, so add AFTER LOP is calculated
      const netSalary = Number((grossSalary - lopDeduction + totalReimbAmount).toFixed(2));

      // 5. Construct Earnings & Deductions arrays for Payslip
      const earnings = [
        { type: "Basic Salary", amount: basic, calculationType: "fixed" },
        { type: "HRA", amount: hra, calculationType: "fixed" },
        { type: "Fixed Allowance", amount: fixedAllow, calculationType: "fixed" }
      ];

      if (totalReimbAmount > 0) {
        earnings.push({ type: "Expense Reimbursement", amount: totalReimbAmount, calculationType: "computed" });
      }

      const deductions = [];
      if (lopDeduction > 0) {
        deductions.push({ type: "Loss of Pay (LOP)", amount: lopDeduction, calculationType: "computed" });
      }

      const payslipId = `PS-${year}${String(month).padStart(2, '0')}-${emp.employeeId}`;

      generatedPayslips.push({
        employee: emp._id,
        payslipId,
        month,
        year,
        basicSalary: basic,
        grossSalary,
        totalDeductions: lopDeduction,
        netSalary,
        workingDays: totalDaysInMonth,
        presentDays,
        leaveDays: paidLeaveDays,
        paidLeaveDays,
        unpaidLeaveDays: absentDays,
        lopDays,
        status: 'Draft',
        organizationName: 'MVP Company', // Fallback, could fetch org name
        salaryType: 'monthly',
        generatedBy: generatedBy || null,
        earnings,
        deductions
      });
    }

    // 6. Save Payslips in bulk (Use upsert or handle duplicates)
    for (const slip of generatedPayslips) {
      await Payslip.findOneAndUpdate(
        { employee: slip.employee, month: slip.month, year: slip.year },
        { $set: slip },
        { upsert: true, new: true }
      );
    }

    // Update status to Processed
    payrollRun.status = 'Processed';
    payrollRun.processedAt = new Date();
    await payrollRun.save();

    // Mark Reimbursements as Processed
    const reimbIds = approvedReimbursements.map(r => r._id);
    if (reimbIds.length > 0) {
      await Reimbursement.updateMany(
        { _id: { $in: reimbIds } },
        { 
          $set: { 
            status: 'Processed',
            processedInMonth: month,
            processedInYear: year
          } 
        }
      );
    }

    return NextResponse.json({ 
      success: true,
      message: `Successfully processed payroll for ${generatedPayslips.length} employees`,
      count: generatedPayslips.length
    });

  } catch (error) {
    console.error("Payroll Process Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
