"use client";

import { useState } from "react";
import OnboardingTracker from "@/components/recruitment/onboarding-tracker";
import SelfOnboardingApprovals from "@/components/recruitment/self-onboarding-approvals";
import { UserCheck, ListTodo } from "lucide-react";

export default function OnboardingPage() {
  const [activeTab, setActiveTab] = useState("self-onboard"); // 'self-onboard' | 'tracker'

  return (
    <div className="p-6 space-y-6">
      {/* Top Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Employee Onboarding</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage incoming self-registered candidates and monitor new hire integration checklists.
          </p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
          <button
            onClick={() => setActiveTab("self-onboard")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "self-onboard"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Self-Registration Approvals</span>
          </button>

          <button
            onClick={() => setActiveTab("tracker")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "tracker"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ListTodo className="w-4 h-4" />
            <span>Onboarding Checklist Tracker</span>
          </button>
        </div>
      </div>

      {/* Tab Contents */}
      {activeTab === "self-onboard" && <SelfOnboardingApprovals />}
      {activeTab === "tracker" && <OnboardingTracker />}
    </div>
  );
}
