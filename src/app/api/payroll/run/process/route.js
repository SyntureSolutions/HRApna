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
      // 2. Fetch Attendance
      const attendanceRecords = await Attendance.find({
        employee: emp._id,
        date: { $gte: startDate, $lte: endDate }
      });

      let presentDays = 0;
      let absentDays = 0;
      let paidLeaveDays = 0;
      let totalOvertimeHours = 0;

      attendanceRecords.forEach(record => {
        if (record.status === 'Present') presentDays++;
        else if (record.status === 'Absent') absentDays++;
        else if (record.status === 'Leave' || record.status === 'On Leave') paidLeaveDays++;
        
        if (record.overtimeHours) {
          totalOvertimeHours += record.overtimeHours;
        }
      });

      const lopDays = absentDays;

      // 3. Dynamic Salary Calculation Engine
      let calculated;
      try {
        calculated = emp.calculateSalaryComponents(null, {
          workingDaysInMonth: totalDaysInMonth,
          lopDays: lopDays
        });
      } catch (e) {
        console.error(`Skipping ${emp.employeeId}: ${e.message}`);
        continue;
      }

      // 4. Fetch Reimbursements
      const empReimbursements = reimbursementMap.get(emp._id.toString()) || [];
      const totalReimbAmount = empReimbursements.reduce((sum, r) => sum + r.amount, 0);

      // 5. Build Earnings Array
      const earnings = [
        { type: "Basic Salary", amount: calculated.basicSalary, calculationType: "computed" },
        ...calculated.earnings.map(e => ({
          type: e.name,
          amount: e.calculatedAmount,
          calculationType: "computed"
        }))
      ];

      if (totalReimbAmount > 0) {
        earnings.push({ type: "Expense Reimbursement", amount: totalReimbAmount, calculationType: "computed" });
      }

      let totalOTAmount = 0;
      if (emp.otApplicable === 'yes' && totalOvertimeHours > 0) {
        const stdBasic = calculated.standardBasic || 0;
        const workingHours = emp.workingHr || 9;
        const hourlyRate = stdBasic / (totalDaysInMonth * workingHours);
        const otMultiplier = 1.5;
        totalOTAmount = Math.round(hourlyRate * otMultiplier * totalOvertimeHours);
        
        if (totalOTAmount > 0) {
          earnings.push({ type: `Overtime Pay (${totalOvertimeHours} hrs @ 1.5x)`, amount: totalOTAmount, calculationType: "computed" });
        }
      }

      // 6. Build Deductions Array
      const deductions = calculated.deductions.map(d => ({
        type: d.name,
        amount: d.calculatedAmount,
        calculationType: "computed"
      }));

      // Since calculateSalaryComponents returns PRORATED earnings, we DO NOT add LOP as a deduction line item.
      // Otherwise it would be a double deduction! We just track lopDays in the payslip metadata.

      const totalDeductions = calculated.totalDeductions;
      const netSalary = calculated.netSalary + totalReimbAmount + totalOTAmount;
      const finalGrossSalary = calculated.totalEarnings + totalOTAmount;

      const payslipId = `PS-${year}${String(month).padStart(2, '0')}-${emp.employeeId}`;

      generatedPayslips.push({
        employee: emp._id,
        payslipId,
        month,
        year,
        basicSalary: calculated.basicSalary,
        grossSalary: finalGrossSalary,
        totalDeductions: totalDeductions,
        netSalary: netSalary,
        workingDays: totalDaysInMonth,
        presentDays,
        leaveDays: paidLeaveDays,
        paidLeaveDays,
        unpaidLeaveDays: absentDays,
        lopDays,
        status: 'Draft',
        organizationName: 'MVP Company', // Fallback, could fetch org name
        salaryType: calculated.salaryType || 'monthly',
        generatedBy: generatedBy || null,
        isPFApplicable: emp.pfApplicable === 'yes',
        isESICApplicable: emp.esicApplicable === 'yes',
        isPTApplicable: deductions.some(d => d.name === 'Professional Tax (PT)'),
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
