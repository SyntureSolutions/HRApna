import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import PayrollRun from '@/lib/db/models/payroll/PayrollRun';
import Employee from '@/lib/db/models/payroll/Employee';
import PayrollConfig from '@/lib/db/models/payroll/PayrollConfig';
import { getEmployeePayrollInputs } from '@/lib/services/payrollInputs';
import { StatutoryCalculator } from '@/lib/utils/statutoryCalculations';
import RetroAdjustment from '@/lib/db/models/payroll/RetroAdjustment';
import PayrollVariableInput from '@/lib/db/models/payroll/PayrollVariableInput';
import VariablePayConfig from '@/lib/db/models/payroll/VariablePayConfig';

export async function GET(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;

        const run = await PayrollRun.findById(id);
        if (!run) return NextResponse.json({ error: "Payroll run not found" }, { status: 404 });

        // Same employee list as the batch processor: active, joined on/before month end
        const employees = await Employee.find({
            'jobDetails.organizationId': run.organizationId,
            status: 'Active',
            'personalDetails.dateOfJoining': { $lte: run.periodEnd }
        });

        const daysInMonth = new Date(run.year, run.month, 0).getDate();
        const payrollConfig = await PayrollConfig.findOne({ company: run.organizationId }).lean();
        const payrollRules = StatutoryCalculator.rulesFromConfig(payrollConfig);

        const previewData = [];

        for (const employee of employees) {
            try {
                // 1. Attendance LOP, joining date, overtime and reimbursements (same as batch)
                const inputs = await getEmployeePayrollInputs({ employee, run, daysInMonth, config: payrollConfig });
                const lopDays = inputs.lopDays;
                const unpaidDays = Math.min(daysInMonth, lopDays + inputs.notJoinedDays);

                // 2. Run Calculation Engine
                const payrollData = employee.calculateSalaryComponents(null, {
                    workingDaysInMonth: daysInMonth,
                    lopDays: unpaidDays,
                    month: run.month,
                    rules: payrollRules,
                    extraEarnings: inputs.overtimeAmount > 0
                        ? [{ name: `Overtime (${inputs.overtimeHours} hrs)`, amount: inputs.overtimeAmount, isOvertime: true }]
                        : []
                });

                // Extract specific components for the preview UI
                const basicSalary = Math.round(payrollData.basicSalary || 0);
                
                const hra = Math.round(payrollData.earnings.find(e => e.name === 'HRA' || e.name === 'House Rent Allowance')?.calculatedAmount || 0);
                const travelAllowance = Math.round(payrollData.earnings.find(e => e.name.includes('Travel') || e.name.includes('Transport') || e.name.includes('Conveyance'))?.calculatedAmount || 0);
                
                const otherAllowance = Math.round(payrollData.earnings
                    .filter(e => !e.autoCalculated && !e.name.includes('HRA') && !e.name.includes('House Rent Allowance') && !e.name.includes('Travel') && !e.name.includes('Transport') && !e.name.includes('Conveyance'))
                    .reduce((sum, e) => sum + e.calculatedAmount, 0));

                const pfDeduction = Math.round(payrollData.deductions.find(d => d.name.includes('PF') || d.name.includes('Provident'))?.calculatedAmount || 0);
                const ptDeduction = Math.round(payrollData.deductions.find(d => d.name.includes('Professional Tax') || d.name === 'PT')?.calculatedAmount || 0);
                const esicDeduction = Math.round(payrollData.deductions.find(d => d.name === 'ESIC')?.calculatedAmount || 0);

                previewData.push({
                    _id: employee._id,
                    employeeId: employee.employeeId,
                    firstName: employee.personalDetails.firstName,
                    lastName: employee.personalDetails.lastName,
                    department: employee.jobDetails.department,
                    // presentDays + lopDays = days payable from the joining date
                    presentDays: daysInMonth - unpaidDays,
                    lopDays: lopDays,
                    notJoinedDays: inputs.notJoinedDays,
                    basicSalary,
                    hra,
                    travelAllowance,
                    otherAllowance,
                    overtimeHours: inputs.overtimeHours,
                    overtimeAmount: inputs.overtimeAmount,
                    reimbursementAmount: inputs.reimbursementTotal,
                    pfDeduction,
                    ptDeduction,
                    esicDeduction,
                    grossSalary: Math.round(payrollData.totalEarnings + inputs.reimbursementTotal),
                    totalDeductions: Math.round(payrollData.totalDeductions),
                    netSalary: Math.round(payrollData.totalEarnings + inputs.reimbursementTotal - payrollData.totalDeductions)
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
