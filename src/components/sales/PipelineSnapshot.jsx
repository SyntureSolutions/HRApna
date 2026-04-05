"use client";

import { DashboardCard } from "./DashboardCard";

export function PipelineSnapshot({ data = [] }) {
  const stages = [
    { label: "Prospecting", color: "bg-slate-400" },
    { label: "Qualification", color: "bg-blue-400" },
    { label: "Proposal", color: "bg-indigo-400" },
    { label: "Negotiation", color: "bg-purple-400" },
    { label: "Closed Won", color: "bg-emerald-400" },
  ];

  const stageData = stages.map(stage => {
    const deals = data.filter(d => d.stage === stage.label);
    const totalValue = deals.reduce((sum, d) => sum + d.dealValue, 0);
    return { ...stage, count: deals.length, value: totalValue };
  });

  const maxValue = Math.max(...stageData.map(s => s.value), 1);

  return (
    <DashboardCard className="lg:col-span-1">
      <h2 className="text-xl font-bold text-slate-900 mb-6">Pipeline Snapshot</h2>
      <div className="space-y-6">
        {stageData.map((stage) => (
          <div key={stage.label} className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="font-semibold text-slate-700">{stage.label}</span>
              <div className="flex gap-3">
                <span className="text-slate-500">{stage.count} deals</span>
                <span className="font-bold text-slate-900">₹{stage.value.toLocaleString()}</span>
              </div>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
               <div 
                 className={`h-full ${stage.color} rounded-full transition-all duration-1000`}
                 style={{ width: `${(stage.value / maxValue) * 100}%` }}
               />
            </div>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}
