import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import PayrollRun from '@/lib/db/models/payroll/PayrollRun';
import Employee from '@/lib/db/models/payroll/Employee';
import Attendance from '@/lib/db/models/payroll/Attendance';
import Leave from '@/lib/db/models/payroll/Leave';
import RetroAdjustment from '@/lib/db/models/payroll/RetroAdjustment';
import PayrollVariableInput from '@/lib/db/models/payroll/PayrollVariableInput';
import VariablePayConfig from '@/lib/db/models/payroll/VariablePayConfig';

export async function GET(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;

        const run = await PayrollRun.findById(id);
        if (!run) return NextResponse.json({ error: "Payroll run not found" }, { status: 404 });

        // Fetch active employees for this organization
        const employees = await Employee.find({
            'jobDetails.organizationId': run.organizationId,
            status: 'Active'
        });

        // Define period dates
        const startDate = run.periodStart;
        const endDate = run.periodEnd;
        const daysInMonth = new Date(run.year, run.month, 0).getDate();

        const previewData = [];

        for (const employee of employees) {
            try {
                // 1. Calculate Attendance-based LOP
                const attendance = await Attendance.find({
                    employee: employee._id,
                    date: { $gte: startDate, $lte: endDate },
                    status: { $in: ['Absent', 'Leave'] }
                });

                const attendanceLopDays = attendance.filter(a =>
                    a.status === 'Absent' || (a.status === 'Leave' && a.leaveType === 'LWP')
                ).length;

                const leaveMonthRecord = await Leave.findOne({
                    employeeId: employee._id,
                    month: run.month,
                    year: run.year
                });
                
                const leaveModelUnpaidDays = leaveMonthRecord 
                    ? (leaveMonthRecord.summary?.unpaidLeaves || 0) + 
                      ((leaveMonthRecord.summary?.halfDayUnpaidLeaves || 0) * 0.5)
                    : 0;

                let lopDays = Math.max(attendanceLopDays, leaveModelUnpaidDays);

                // 2. Run Calculation Engine
                const payrollData = employee.calculateSalaryComponents(null, {
                    workingDaysInMonth: daysInMonth,
                    lopDays: lopDays,
                    month: run.month
                });

                // Extract specific components for the preview UI
                const basicSalary = Math.round(payrollData.basicSalary || 0);
                
                const hra = Math.round(payrollData.earnings.find(e => e.name === 'HRA' || e.name === 'House Rent Allowance')?.calculatedAmount || 0);
                const travelAllowance = Math.round(payrollData.earnings.find(e => e.name.includes('Travel') || e.name.includes('Transport') || e.name.includes('Conveyance'))?.calculatedAmount || 0);
                
                const otherAllowance = Math.round(payrollData.earnings
                    .filter(e => !e.name.includes('HRA') && !e.name.includes('House Rent Allowance') && !e.name.includes('Travel') && !e.name.includes('Transport') && !e.name.includes('Conveyance'))
                    .reduce((sum, e) => sum + e.calculatedAmount, 0));

                const pfDeduction = Math.round(payrollData.deductions.find(d => d.name.includes('PF') || d.name.includes('Provident'))?.calculatedAmount || 0);
                const ptDeduction = Math.round(payrollData.deductions.find(d => d.name.includes('Professional Tax') || d.name === 'PT')?.calculatedAmount || 0);

                previewData.push({
                    _id: employee._id,
                    employeeId: employee.employeeId,
                    firstName: employee.personalDetails.firstName,
                    lastName: employee.personalDetails.lastName,
                    department: employee.jobDetails.department,
                    presentDays: daysInMonth - lopDays,
                    lopDays: lopDays,
                    basicSalary,
                    hra,
                    travelAllowance,
                    otherAllowance,
                    pfDeduction,
                    ptDeduction
                });
            } catch (empError) {
                console.error(`Error generating preview for ${employee.employeeId}:`, empError);
                // Still push basic data so they appear in list
                previewData.push({
                    _id: employee._id,
                    employeeId: employee.employeeId,
                    firstName: employee.personalDetails.firstName,
                    lastName: employee.personalDetails.lastName,
                    department: employee.jobDetails.department,
                    presentDays: daysInMonth,
                    lopDays: 0,
                    basicSalary: 0,
                    hra: 0,
                    travelAllowance: 0,
                    otherAllowance: 0,
                    pfDeduction: 0,
                    ptDeduction: 0,
                    error: true
                });
            }
        }

        return NextResponse.json({ employees: previewData });
    } catch (error) {
        console.error("Preview API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
