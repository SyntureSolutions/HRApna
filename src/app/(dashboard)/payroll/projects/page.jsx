"use client";
import React from "react";
import { Briefcase } from "lucide-react";

export default function ProjectsPage() {
    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                    <Briefcase size={20} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Project Management</h1>
                    <p className="text-sm text-slate-500">Manage client projects and team assignments.</p>
                </div>
            </div>
            
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
                <Briefcase size={48} className="mx-auto text-slate-300 mb-4" />
                <h2 className="text-xl font-semibold text-slate-800 mb-2">Projects Module Coming Soon</h2>
                <p className="text-slate-500 max-w-md mx-auto">
                    The Project Management module is currently under development. Soon you will be able to create projects, assign teams, and track billable hours here.
                </p>
            </div>
        </div>
    );
}