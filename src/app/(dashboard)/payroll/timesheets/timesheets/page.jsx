import TimesheetApprovals from '@/components/payroll/TimesheetApprovals';

export default function TimesheetApprovalsPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Timesheet Approvals</h1>
        <p className="text-sm text-slate-500 mt-1">
          Review and approve employee timesheets.
        </p>
      </div>
      <TimesheetApprovals />
    </div>
  );
}
