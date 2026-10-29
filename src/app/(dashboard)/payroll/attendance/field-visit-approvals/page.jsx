"use client";
import React from "react";
import { CheckSquare } from "lucide-react";

export default function FieldVisitPage() {
    return (
        <div className="p-8 max-w-7xl mx-auto min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-50 via-white to-slate-50">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                    <CheckSquare size={20} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Field Visit Approvals</h1>
                    <p className="text-sm text-slate-500">Review and approve employee field visit requests.</p>
                </div>
            </div>
            
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
                <CheckSquare size={48} className="mx-auto text-slate-300 mb-4" />
                <h2 className="text-xl font-semibold text-slate-800 mb-2">No Pending Field Visits</h2>
                <p className="text-slate-500 max-w-md mx-auto">
                    There are currently no pending field visit requests requiring your approval.
                </p>
            </div>
        </div>
    );
}