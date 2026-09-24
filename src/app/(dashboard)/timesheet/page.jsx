"use client";

import React, { Suspense } from "react";
import { useSession } from "@/context/SessionContext";
import TimesheetTab from "@/components/payroll/TimesheetTab";
import { Loader2, Timer } from "lucide-react";

function TimesheetPageContent() {
  const { user, loading } = useSession();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <p className="text-slate-500 text-sm">Loading your timesheet…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-16 text-slate-500">
        Please log in to access your timesheet.
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 p-6 md:p-8 mb-12">
      {/* Page Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2.5 bg-indigo-50 rounded-xl border border-indigo-100">
          <Timer className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">My Timesheet</h1>
          <p className="text-sm text-slate-500">Log hours against your assigned projects each week</p>
        </div>
      </div>

      <TimesheetTab user={user} employee={null} />
    </div>
  );
}

export default function TimesheetPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    }>
      <TimesheetPageContent />
    </Suspense>
  );
}
