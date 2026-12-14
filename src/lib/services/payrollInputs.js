import Attendance from '@/lib/db/models/payroll/Attendance';
import Leave from '@/lib/db/models/payroll/Leave';
import OvertimeRequest from '@/lib/db/models/payroll/OvertimeRequest';
import Reimbursement from '@/lib/db/models/payroll/Reimbursement';

/**
 * Collects the month's variable payroll inputs for one employee.
 * Shared by the payroll preview and the batch processor so both show the same numbers.
 *
 * - notJoinedDays: days of the month before the joining date (mid-month joiners are paid only from DOJ)
 * - attendanceLopDays: absent / LWP days on or after joining
 * - overtimeHours / overtimeAmount: approved OT (only if employee.otApplicable === 'yes')
 * - reimbursements / reimbursementTotal: HR-approved expense claims not yet paid in another month
 */
export async function getEmployeePayrollInputs({ employee, run, daysInMonth, config }) {
    const startDate = new Date(run.periodStart);
    const endDate = new Date(run.periodEnd);
    endDate.setHours(23, 59, 59, 999); // include the whole last day of the month

    // 1. Mid-month joiner: unpaid days before the date of joining
    let notJoinedDays = 0;
    let effectiveStart = startDate;
    const doj = employee.personalDetails?.dateOfJoining ? new Date(employee.personalDetails.dateOfJoining) : null;
    if (doj && doj.getFullYear() === run.year && doj.getMonth() + 1 === run.month) {
        notJoinedDays = Math.min(daysInMonth, Math.max(0, doj.getDate() - 1));
        effectiveStart = doj > startDate ? doj : startDate;
    }

    // 2. Attendance in the period (from joining date onward)
    const attendance = await Attendance.find({
        employee: employee._id,
        date: { $gte: effectiveStart, $lte: endDate },
    }).lean();

    const attendanceLopDays = attendance.filter(a =>
        a.status === 'Absent' || (a.status === 'Leave' && a.leaveType === 'LWP')
    ).length;
    const paidLeaveDays = attendance.filter(a => a.status === 'Leave' && a.leaveType !== 'LWP').length;

    const leaveMonthRecord = await Leave.findOne({ employeeId: employee._id, month: run.month, year: run.year });
    const leaveModelUnpaidDays = leaveMonthRecord
        ? (leaveMonthRecord.summary?.unpaidLeaves || 0) + ((leaveMonthRecord.summary?.halfDayUnpaidLeaves || 0) * 0.5)
        : 0;

    // Both systems may record the same leave, so use the higher value (not the sum)
    const lopDays = Math.max(attendanceLopDays, leaveModelUnpaidDays);

    // 3. Overtime (only for OT-applicable employees)
    let overtimeHours = 0;
    let overtimeAmount = 0;
    let overtimeRate = 0;
    if (employee.otApplicable === 'yes') {
        const attendanceOtHours = attendance.reduce((sum, a) => sum + (a.overtimeHours || 0), 0);
        const approvedRequests = await OvertimeRequest.find({
            employee: employee._id,
            status: 'Approved',
            date: { $gte: startDate, $lte: endDate },
        }).lean();
        const requestOtHours = approvedRequests.reduce((sum, r) => sum + (r.hours || 0), 0);

        // Approving OT from the payroll screen also writes it into attendance, so take the
        // higher of the two instead of adding them (avoids double counting).
        overtimeHours = Math.max(attendanceOtHours, requestOtHours);

        if (overtimeHours > 0) {
            const monthlyBasic = employee.payslipStructure?.basicSalary || 0;
            const workingDays = config?.workingDaysPerMonth || 26;
            const hoursPerDay = employee.workingHr || 8;
            const multiplier = config?.overtimeRate || 1.5;
            overtimeRate = monthlyBasic / workingDays / hoursPerDay * multiplier;
            overtimeAmount = Math.round(overtimeRate * overtimeHours);
        }
    }

    // 4. Approved reimbursements for expenses up to this month end (a November bill is not paid
    //    in a September run). Re-running the same month picks up the ones it already paid.
    const reimbursements = await Reimbursement.find({
        employee: employee._id,
        $or: [
            { status: 'Approved', expenseDate: { $lte: endDate } },
            { status: 'Processed', processedInMonth: run.month, processedInYear: run.year },
        ],
    }).lean();
    const reimbursementTotal = reimbursements.reduce((sum, r) => sum + (r.amount || 0), 0);

    return {
        notJoinedDays,
        lopDays,
        paidLeaveDays,
        overtimeHours,
        overtimeAmount,
        overtimeRate: Math.round(overtimeRate * 100) / 100,
        reimbursements,
        reimbursementTotal,
    };
}
