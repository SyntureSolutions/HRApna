"use client";

import { useSession } from "@/context/SessionContext";

export default function SalesDashboardPage() {
  const { user } = useSession();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">
          Welcome to the CRM, {user?.name}
        </h1>
        <p className="text-slate-500 text-lg">
          Here is your high-level overview of your sales pipeline and activities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {/* Placeholder Metrics */}
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <h3 className="text-slate-500 font-semibold text-sm mb-1 uppercase tracking-wider">Active Deals</h3>
           <p className="text-3xl font-bold text-slate-900">0</p>
         </div>
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <h3 className="text-slate-500 font-semibold text-sm mb-1 uppercase tracking-wider">Pipeline Value</h3>
           <p className="text-3xl font-bold text-emerald-600">₹0</p>
         </div>
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <h3 className="text-slate-500 font-semibold text-sm mb-1 uppercase tracking-wider">Pending Follow-ups</h3>
           <p className="text-3xl font-bold text-amber-600">0</p>
         </div>
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <h3 className="text-slate-500 font-semibold text-sm mb-1 uppercase tracking-wider">Deals Won (This Month)</h3>
           <p className="text-3xl font-bold text-indigo-600">0</p>
         </div>
      </div>

      <div className="h-96 w-full bg-slate-100 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center">
         <div className="text-center space-y-2">
            <p className="text-slate-500 font-medium">Analytics Engine Booting Up...</p>
            <p className="text-slate-400 text-sm">Real-time pipeline charts will render here in Phase 4.</p>
         </div>
      </div>
    </div>
  );
}
