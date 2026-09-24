import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import PayrollRun from '@/lib/db/models/payroll/PayrollRun';
import Employee from '@/lib/db/models/payroll/Employee';
import Attendance from '@/lib/db/models/payroll/Attendance';
import Leave from '@/lib/db/models/payroll/Leave';
import Payslip from '@/lib/db/models/payroll/Payslip';
import RetroAdjustment from '@/lib/db/models/payroll/RetroAdjustment';
import PayrollVariableInput from '@/lib/db/models/payroll/PayrollVariableInput';
import VariablePayConfig from '@/lib/db/models/payroll/VariablePayConfig';
import { logActivity } from '@/lib/logger';
import { generateAutomatedComplianceReports } from '@/lib/utils/complianceGenerator';
import { StatutoryCalculator } from '@/lib/utils/statutoryCalculations';

export async function POST(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const body = await request.json();
        const { performedBy, adHocInputs = [] } = body;

        const run = await PayrollRun.findById(id);
        if (!run) return NextResponse.json({ error: "Payroll run not found" }, { status: 404 });
        if (run.status === 'Locked' || run.status === 'Cancelled') {
            return NextResponse.json({ error: "Cannot process a Locked or Cancelled payroll run." }, { status: 400 });
        }

        run.status = 'Processing';
        run.logs.push({ message: "Started batch processing...", level: 'info' });
        await run.save();

        // DEBUG: Log the organizationId from the run to verify it is correct
        console.log('[PAYROLL-PROCESS] Run orgId:', run.organizationId?.toString(), '| Month:', run.month, '| Year:', run.year);

        // Fetch active employees for this organization who joined on or before the period end date
        const employees = await Employee.find({
            'jobDetails.organizationId': run.organizationId,
            status: 'Active',
            'personalDetails.dateOfJoining': { $lte: run.periodEnd }
        });

        // DEBUG: Log how many employees were found
        console.log(`[PAYROLL-PROCESS] Found ${employees.length} active employees for org:`, run.organizationId?.toString());

        if (employees.length === 0) {
            // Check if employees exist at all for this org (regardless of status)
            const anyEmp = await Employee.find({ 'jobDetails.organizationId': run.organizationId });
            console.log(`[PAYROLL-PROCESS] Total employees in org (any status): ${anyEmp.length}`);
            anyEmp.slice(0, 3).forEach(e => {
                console.log(`  -> Emp: ${e.employeeId} | status: ${e.status} | orgId: ${e.jobDetails?.organizationId?.toString()}`);
            });
        }

        let totalGross = 0;
        let totalDeductions = 0;
        let totalNet = 0;
        let processedCount = 0;
        let failedCount = 0;

        // Define period dates
        const startDate = run.periodStart;
        const endDate = run.periodEnd;
        const daysInMonth = new Date(run.year, run.month, 0).getDate();

        // Get the starting number for new Payslips
        const lastPayslip = await Payslip.findOne({}, { payslipId: 1 }).sort({ createdAt: -1 });
        let nextPayslipNum = 1;
        if (lastPayslip && lastPayslip.payslipId && lastPayslip.payslipId.startsWith('PSL')) {
            const lastNum = parseInt(lastPayslip.payslipId.replace('PSL', ''), 10);
            if (!isNaN(lastNum)) nextPayslipNum = lastNum + 1;
        } else {
            nextPayslipNum = Date.now() % 1000000;
        }

        for (const employee of employees) {
            try {
                // 0. Populate necessary refs
                await employee.populate('jobDetails.organizationId');

                // 1. Calculate Attendance-based LOP
                const attendance = await Attendance.find({
                    employee: employee._id,
                    date: { $gte: startDate, $lte: endDate },
                    status: { $in: ['Absent', 'Leave'] }
                });

                // Count Absent days and LWP leave days from attendance
                const attendanceLopDays = attendance.filter(a =>
                    a.status === 'Absent' || (a.status === 'Leave' && a.leaveType === 'LWP')
                ).length;

                // Also check the Leave monthly model for unpaid leave days (approved via leave application)
                // This catches cases where attendance isn't manually synced
                const leaveMonthRecord = await Leave.findOne({
                    employeeId: employee._id,
                    month: run.month,
                    year: run.year
                });
                
                const leaveModelUnpaidDays = leaveMonthRecord 
                    ? (leaveMonthRecord.summary?.unpaidLeaves || 0) + 
                      ((leaveMonthRecord.summary?.halfDayUnpaidLeaves || 0) * 0.5)
                    : 0;

                // Use the higher value to ensure we don't miss any deductions
                // The two systems may overlap, so use max (not sum) to avoid double-counting
                let lopDays = Math.max(attendanceLopDays, leaveModelUnpaidDays);

                const retros = await RetroAdjustment.find({
                    employeeId: employee._id,
                    status: 'Pending',
                    // Optionally filter for retros intended for this specific month
                });

                // 2.5 Fetch Variable Pay Inputs
                const variableInputs = await PayrollVariableInput.find({
                    payrollRunId: run._id,
                    employeeId: employee._id
                });

                // Fetch component names for display
                // Optimization: We could cache these outside the loop
                const variableComponents = await VariablePayConfig.find({
                    _id: { $in: variableInputs.map(v => v.componentId) }
                });
                const componentMap = {};
                variableComponents.forEach(c => componentMap[c._id.toString()] = c.name);

                // Add Ad-hoc Inputs (Bonuses/Deductions/Absent Days)
                let adHocBonus = 0;
                let adHocDeduction = 0;
                const employeeAdHoc = adHocInputs.find(input => input.employeeId === employee._id.toString());
                if (employeeAdHoc) {
                    adHocBonus = parseFloat(employeeAdHoc.bonusAmount) || 0;
                    adHocDeduction = parseFloat(employeeAdHoc.deductionAmount) || 0;
                    if (employeeAdHoc.lopDays !== undefined && employeeAdHoc.lopDays !== '') {
                        lopDays = parseFloat(employeeAdHoc.lopDays) || 0;
                    }
                }

                // 3. Run Calculation Engine
                const payrollData = employee.calculateSalaryComponents(null, {
                    workingDaysInMonth: daysInMonth,
                    lopDays: lopDays,
                    month: run.month
                });

                // Add Retros to calculations
                let retroEarningTotal = retros.filter(r => r.type === 'Earning').reduce((sum, r) => sum + r.amount, 0);
                let retroDeductionTotal = retros.filter(r => r.type === 'Deduction').reduce((sum, r) => sum + r.amount, 0);

                // Add Variable Pay to calculations
                let variablePayTotal = variableInputs.reduce((sum, v) => sum + v.payoutAmount, 0);

                // Adjust final numbers
                const finalGross = payrollData.totalEarnings + retroEarningTotal + variablePayTotal + adHocBonus;
                const finalDeductions = payrollData.totalDeductions + retroDeductionTotal + adHocDeduction;
                const finalNet = finalGross - finalDeductions;

                // Paid leaves from attendance
                const paidLeaveDays = attendance.filter(a => 
                    a.status === 'Leave' && a.leaveType !== 'LWP'
                ).length;

                // 4. Create/Update Payslip
                const payslipData = {
                    employee: employee._id,
                    month: run.month,
                    year: run.year,
                    basicSalary: Math.round(payrollData.basicSalary),
                    grossSalary: Math.round(finalGross),
                    totalDeductions: Math.round(finalDeductions),
                    netSalary: Math.round(finalNet),
                    earnings: payrollData.earnings.map(e => ({
                        type: e.name,
                        amount: Math.round(e.calculatedAmount),
                        calculationType: e.calculationType || 'fixed',
                        percentage: e.percentage || 0
                    })),
                    deductions: payrollData.deductions.map(d => ({
                        type: d.name,
                        amount: Math.round(d.calculatedAmount),
                        calculationType: d.calculationType || 'fixed',
                        percentage: d.percentage || 0
                    })),
                    workingDays: daysInMonth,
                    presentDays: daysInMonth - lopDays,
                    lopDays: lopDays,
                    paidLeaveDays: paidLeaveDays,
                    unpaidLeaveDays: lopDays,
                    leaveDays: paidLeaveDays + lopDays,
                    status: 'Draft',
                    organizationName: employee.jobDetails?.organizationId?.name || "N/A",
                    organizationId: employee.jobDetails?.organizationId?._id || employee.jobDetails?.organizationId || run.organizationId,
                    payrollRunId: run._id,
                    salaryType: payrollData.salaryType,
                    generatedBy: performedBy
                };

                // Populate statutory details in payslipData
                const pfComponent = payrollData.deductions.find(d => d.name.includes('PF') || d.name.includes('Provident'));
                const esicComponent = payrollData.deductions.find(d => d.name === 'ESIC');
                const ptComponent = payrollData.deductions.find(d => d.name.includes('Professional Tax') || d.name === 'PT');

                const uan = employee.salaryDetails?.uanNumber || "";
                const ip = employee.salaryDetails?.esiNumber || employee.salaryDetails?.ipNumber || "";

                if (pfComponent) {
                    const pfBreakdown = StatutoryCalculator.calculatePF(payrollData.basicSalary, 0, employee.isVoluntaryPF === "yes");
                    payslipData.pfDetails = {
                        employeeContribution: pfBreakdown.employeeContribution,
                        employerContribution: pfBreakdown.employerContribution,
                        pensionContribution: pfBreakdown.pensionContribution,
                        edliContribution: pfBreakdown.edliContribution,
                        adminCharges: pfBreakdown.adminCharges,
                        uanNumber: uan
                    };
                    payslipData.isPFApplicable = true;
                }

                if (esicComponent) {
                    const esicBreakdown = StatutoryCalculator.calculateESIC(finalGross);
                    payslipData.esicDetails = {
                        employeeContribution: esicBreakdown.employeeContribution,
                        employerContribution: esicBreakdown.employerContribution,
                        ipNumber: ip
                    };
                    payslipData.isESICApplicable = true;
                }

                if (ptComponent) {
                    payslipData.professionalTax = ptComponent.calculatedAmount;
                    payslipData.isPTApplicable = true;
                }

                payslipData.leaveDetails = {
                    paidLeaves: paidLeaveDays,
                    unpaidLeaves: lopDays,
                    leaveDeduction: Math.round(payrollData.lopAmount || 0)
                };

                // Add additional retro entries if any
                if (retros.length > 0) {
                    retros.forEach(r => {
                        if (r.type === 'Earning') {
                            payslipData.earnings.push({ type: r.componentName + " (Retro)", amount: r.amount });
                        } else {
                            payslipData.deductions.push({ type: r.componentName + " (Retro)", amount: r.amount });
                        }
                    });
                }

                const payslipEarnings = [
                    ...payrollData.earnings.map(c => ({
                        type: c.name || c.type,
                        amount: Math.round(Number(c.calculatedAmount) || Number(c.amount) || 0)
                    })),
                    ...retros.filter(r => r.type === 'Earning').map(r => ({
                        type: r.componentName + " (Retro)",
                        amount: Math.round(Number(r.amount) || 0)
                    })),
                    ...variableInputs.map(v => ({
                        type: componentMap[v.componentId.toString()] || "Variable Pay",
                        amount: Math.round(Number(v.payoutAmount) || 0)
                    })),
                    ...(adHocBonus > 0 ? [{ type: 'Ad-hoc Bonus', amount: Math.round(Number(adHocBonus) || 0) }] : [])
                ];

                const payslipDeductions = [
                    ...payrollData.deductions.map(c => ({
                        type: c.name || c.type,
                        amount: Math.round(Number(c.calculatedAmount) || Number(c.amount) || 0)
                    })),
                    ...retros.filter(r => r.type === 'Deduction').map(r => ({
                        type: r.componentName + " (Retro)",
                        amount: Math.round(Number(r.amount) || 0)
                    })),
                    ...(adHocDeduction > 0 ? [{ type: 'Ad-hoc Deduction', amount: Math.round(Number(adHocDeduction) || 0) }] : [])
                ];

                // Upsert Payslip
                if (payslipData.grossSalary > 0) {
                    const existingPayslip = await Payslip.findOne({ employee: employee._id, month: run.month, year: run.year });
                    if (existingPayslip) {
                        existingPayslip.set({
                            ...payslipData,
                            earnings: payslipEarnings,
                            deductions: payslipDeductions
                        });
                        await existingPayslip.save();
                    } else {
                        payslipData.payslipId = `PSL${String(nextPayslipNum + processedCount).padStart(6, "0")}`;
                        await Payslip.create({
                            ...payslipData,
                            earnings: payslipEarnings,
                            deductions: payslipDeductions
                        });
                    }
                }

                // 5. Update Retros to 'Applied'
                if (retros.length > 0) {
                    await RetroAdjustment.updateMany(
                        { _id: { $in: retros.map(r => r._id) } },
                        { status: 'Applied', appliedInMonth: run.month, appliedInYear: run.year }
                    );
                }

                totalGross += finalGross;
                totalDeductions += finalDeductions;
                totalNet += finalNet;
                processedCount++;

            } catch (err) {
                console.error(`Error processing employee ${employee.employeeId} (${employee.personalDetails.firstName} ${employee.personalDetails.lastName}):`, err);
                failedCount++;
                run.logs.push({
                    message: `Failed for ${employee.personalDetails.firstName} ${employee.personalDetails.lastName} (${employee.employeeId}): ${err.message}`,
                    level: 'error',
                    employeeId: employee._id
                });
            }
        }

        run.status = 'Completed';
        try {
            await generateAutomatedComplianceReports(run.month, run.year, performedBy);
            run.logs.push({ message: 'Compliance reports auto-generated.', level: 'info' });
        } catch(e) {
            console.error('Compliance Gen Error:', e);
        }
        run.totalEmployees = employees.length;
        run.processedEmployees = processedCount;
        run.failedEmployeesCount = failedCount;
        run.totalGrossSalary = Math.round(totalGross);
        run.totalDeductions = Math.round(totalDeductions);
        run.totalNetSalary = Math.round(totalNet);
        run.logs.push({ message: `Processing finished. ${processedCount} succeeded, ${failedCount} failed.`, level: 'info' });

        await run.save();

        return NextResponse.json({
            message: "Batch processing completed",
            processedCount,
            failedCount,
            totals: { totalGross, totalDeductions, totalNet }
        });

    } catch (error) {
        console.error("Batch Processor Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
