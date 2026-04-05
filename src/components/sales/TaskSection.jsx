"use client";

import { DashboardCard } from "./DashboardCard";
import { CheckCircle2, Circle, Clock, MoreHorizontal } from "lucide-react";

export function TaskSection() {
  const tasks = [
    { title: "Follow up with Michael", time: "09:00 AM", priority: "High", done: false },
    { title: "Send quotation to Acme Corp", time: "11:30 AM", priority: "Medium", done: true },
    { title: "Quarterly review with Sarah", time: "02:00 PM", priority: "High", done: false },
    { title: "Update CRM for new leads", time: "04:30 PM", priority: "Low", done: false },
  ];

  return (
    <DashboardCard className="lg:col-span-1">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-900">Today's Tasks</h2>
        <span className="bg-indigo-50 text-indigo-600 text-xs font-bold px-2 py-1 rounded-lg">4 Total</span>
      </div>
      <div className="space-y-4">
        {tasks.map((task, idx) => (
          <div key={idx} className={`group flex items-center gap-4 p-3 rounded-xl border border-transparent transition-all ${task.done ? 'opacity-60' : 'hover:border-slate-100 hover:bg-slate-50'}`}>
            <button className="text-slate-300 hover:text-indigo-600 transition-colors">
              {task.done ? <CheckCircle2 className="w-6 h-6 text-emerald-500" /> : <Circle className="w-6 h-6" />}
            </button>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold truncate ${task.done ? 'line-through text-slate-400' : 'text-slate-900 group-hover:text-indigo-600'}`}>
                {task.title}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <Clock className="w-3 h-3 text-slate-400" />
                <span className="text-xs text-slate-400 font-medium">{task.time}</span>
                <span className="w-1 h-1 rounded-full bg-slate-300" />
                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                  task.priority === 'High' ? 'text-rose-500' : task.priority === 'Medium' ? 'text-amber-500' : 'text-emerald-500'
                }`}>
                  {task.priority}
                </span>
              </div>
            </div>
            <button className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-slate-600 transition-opacity">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
      <button className="w-full mt-6 py-3 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 text-sm font-semibold hover:border-indigo-300 hover:text-indigo-500 transition-all">
        + Add New Task
      </button>
    </DashboardCard>
  );
}
