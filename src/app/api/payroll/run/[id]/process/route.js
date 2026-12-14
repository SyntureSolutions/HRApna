import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import PayrollRun from '@/lib/db/models/payroll/PayrollRun';
import Employee from '@/lib/db/models/payroll/Employee';
import Payslip from '@/lib/db/models/payroll/Payslip';
import PayrollConfig from '@/lib/db/models/payroll/PayrollConfig';
import Reimbursement from '@/lib/db/models/payroll/Reimbursement';
import { getEmployeePayrollInputs } from '@/lib/services/payrollInputs';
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

        const daysInMonth = new Date(run.year, run.month, 0).getDate();
        // Company payroll settings (working days per month, overtime multiplier)
        const payrollConfig = await PayrollConfig.findOne({ company: run.organizationId }).lean();
        // PF ceiling / ESIC limit / MLWF etc. from Payroll Settings
        const payrollRules = StatutoryCalculator.rulesFromConfig(payrollConfig);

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

                // 1. Attendance LOP, joining date, overtime and approved reimbursements
                const inputs = await getEmployeePayrollInputs({ employee, run, daysInMonth, config: payrollConfig });
                let lopDays = inputs.lopDays;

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

                // Days before the joining date are unpaid (a joiner on the 15th is paid from the 15th)
                const unpaidDays = Math.min(daysInMonth, lopDays + inputs.notJoinedDays);

                // 3. Run Calculation Engine (overtime counts as wages for gross / ESIC / PT)
                const payrollData = employee.calculateSalaryComponents(null, {
                    workingDaysInMonth: daysInMonth,
                    lopDays: unpaidDays,
                    month: run.month,
                    rules: payrollRules,
                    extraEarnings: inputs.overtimeAmount > 0
                        ? [{ name: `Overtime (${inputs.overtimeHours} hrs)`, amount: inputs.overtimeAmount, isOvertime: true }]
                        : []
                });

                // Reimbursements are paid with salary but are not wages (no PF / ESIC / PT on them)
                const reimbursementTotal = inputs.reimbursementTotal;

                // Add Retros to calculations
                let retroEarningTotal = retros.filter(r => r.type === 'Earning').reduce((sum, r) => sum + r.amount, 0);
                let retroDeductionTotal = retros.filter(r => r.type === 'Deduction').reduce((sum, r) => sum + r.amount, 0);

                // Add Variable Pay to calculations
                let variablePayTotal = variableInputs.reduce((sum, v) => sum + v.payoutAmount, 0);

                // Adjust final numbers
                const finalGross = payrollData.totalEarnings + retroEarningTotal + variablePayTotal + adHocBonus + reimbursementTotal;
                const finalDeductions = payrollData.totalDeductions + retroDeductionTotal + adHocDeduction;
                const finalNet = finalGross - finalDeductions;

                const paidLeaveDays = inputs.paidLeaveDays;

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
                    presentDays: daysInMonth - unpaidDays,
                    lopDays: lopDays,
                    overtimeHours: inputs.overtimeHours,
                    overtimeAmount: inputs.overtimeAmount,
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
                    // Same numbers the calculation used (ceiling / rates from Payroll Settings)
                    payslipData.pfDetails = {
                        employeeContribution: Math.round(pfComponent.calculatedAmount),
                        employerContribution: Math.round(pfComponent.employerContribution || 0),
                        pensionContribution: Math.round(pfComponent.epsContribution || 0),
                        edliContribution: Math.round(pfComponent.edliContribution || 0),
                        adminCharges: Math.round(pfComponent.adminCharges || 0),
                        pfWages: Math.round(pfComponent.pfWages || 0),
                        epsWages: Math.round(pfComponent.epsWages || 0),
                        uanNumber: uan
                    };
                    payslipData.isPFApplicable = true;
                }

                const lwfComponent = payrollData.deductions.find(d => d.name === 'MLWF');
                if (lwfComponent) {
                    payslipData.lwfDetails = {
                        employeeContribution: Math.round(lwfComponent.calculatedAmount),
                        employerContribution: Math.round(lwfComponent.employerContribution || 0)
                    };
                }

                if (esicComponent) {
                    // Use the exact ESIC deducted by the calculation engine (0.75% EE / 3.25% ER)
                    payslipData.esicDetails = {
                        employeeContribution: Math.round(esicComponent.calculatedAmount),
                        employerContribution: Math.round(esicComponent.employerContribution || 0),
                        esicWages: Math.round(esicComponent.esicWages || payrollData.totalEarnings),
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
                    ...(adHocBonus > 0 ? [{ type: 'Ad-hoc Bonus', amount: Math.round(Number(adHocBonus) || 0) }] : []),
                    ...(reimbursementTotal > 0 ? [{ type: 'Expense Reimbursement', amount: Math.round(reimbursementTotal), calculationType: 'computed' }] : [])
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

                // Mark the approved reimbursements as paid in this month's payroll
                if (inputs.reimbursements.length > 0 && payslipData.grossSalary > 0) {
                    await Reimbursement.updateMany(
                        { _id: { $in: inputs.reimbursements.map(r => r._id) } },
                        { $set: { status: 'Processed', processedInMonth: run.month, processedInYear: run.year } }
                    );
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
