"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "@/context/SessionContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users, Target, Activity } from "lucide-react";

export default function SupervisorDashboard() {
  const { user } = useSession();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role === "supervisor") {
      fetch(`/api/supervisor/dashboard/summary?supervisorId=${user.id}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setSummary(data.data);
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to load dashboard summary:", err);
          setLoading(false);
        });
    } else if (user) {
      setLoading(false); // Not a supervisor or role not matched perfectly yet
    }
  }, [user]);

  if (loading) {
    return <div className="p-8">Loading Dashboard...</div>;
  }

  if (user?.role !== "supervisor") {
    // Alternatively redirect to unauthorized or home
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-slate-800">Team Dashboard</h1>
        <p className="text-slate-600 mt-2">You do not have supervisor privileges.</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">My Team Dashboard</h1>
      <p className="text-slate-600">Overview of your team's performance and pending tasks.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white shadow-sm border border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Team Members</CardTitle>
            <Users className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{summary?.teamSize || 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Pending Goal Approvals</CardTitle>
            <Target className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{summary?.pendingGoalApprovals || 0}</div>
            <p className="text-xs text-slate-500 mt-1">Requires your review</p>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Team Attendance Status</CardTitle>
            <Activity className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">Good</div>
            <p className="text-xs text-slate-500 mt-1">No anomalies detected today</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4 text-slate-800">Direct Reports</h2>
        {summary?.teamMembers?.length > 0 ? (
          <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b">
                  <th className="p-4 font-semibold text-slate-600">Employee Name</th>
                  <th className="p-4 font-semibold text-slate-600">Designation</th>
                  <th className="p-4 font-semibold text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.teamMembers.map((emp) => (
                  <tr key={emp._id} className="border-b last:border-0 hover:bg-slate-50">
                    <td className="p-4 font-medium text-slate-800">
                      {emp.personalDetails?.firstName} {emp.personalDetails?.lastName}
                    </td>
                    <td className="p-4 text-slate-600">{emp.jobDetails?.designation || "N/A"}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 text-xs font-semibold bg-emerald-100 text-emerald-700 rounded-full">Active</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 bg-slate-50 border rounded-lg text-center text-slate-500">
            No team members assigned to you currently.
          </div>
        )}
      </div>
    </div>
  );
}
