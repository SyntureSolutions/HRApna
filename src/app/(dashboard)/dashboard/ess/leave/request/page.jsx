import LeaveApplicationForm from '@/components/payroll/leave-application-form';

export default function LeaveApplicationPage() {
  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Request Leave</h1>
          <p className="text-slate-500 text-sm mt-0.5">Submit a new leave application for approval.</p>
        </div>
      </div>
      <LeaveApplicationForm />
    </div>
  );
}
