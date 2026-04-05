"use client";

import { DashboardCard } from "./DashboardCard";
import { Phone, Mail, MessageSquare, StickyNote, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export function ActivityFeed({ activities = [] }) {
  const getIcon = (type) => {
    switch (type) {
      case "Call": return <Phone className="w-4 h-4" />;
      case "Email": return <Mail className="w-4 h-4" />;
      case "Meeting": return <MessageSquare className="w-4 h-4" />;
      case "Note": return <StickyNote className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getColor = (type) => {
    switch (type) {
      case "Call": return "text-blue-600 bg-blue-50";
      case "Email": return "text-indigo-600 bg-indigo-50";
      case "Meeting": return "text-emerald-600 bg-emerald-50";
      case "Note": return "text-amber-600 bg-amber-50";
      default: return "text-slate-600 bg-slate-50";
    }
  };

  return (
    <DashboardCard className="lg:col-span-1">
      <h2 className="text-xl font-bold text-slate-900 mb-6">Recent Activity</h2>
      <div className="relative pl-6 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
        {activities.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-4">No recent activities found.</p>
        ) : (
          activities.map((activity, idx) => (
            <div key={activity._id || idx} className="relative">
              <div className={`absolute -left-6 top-1 w-6 h-6 rounded-full flex items-center justify-center border-4 border-white ${getColor(activity.activityType)} shadow-sm z-10`}>
                {getIcon(activity.activityType)}
              </div>
              <div className="space-y-1">
                <div className="flex justify-between items-start">
                  <p className="text-sm font-semibold text-slate-900">{activity.subject}</p>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-tight">
                    {formatDistanceToNow(new Date(activity.date), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-sm text-slate-500 line-clamp-2">{activity.description}</p>
                <div className="flex items-center gap-2 pt-1">
                   <div className="w-5 h-5 rounded-full bg-slate-200 border border-white" />
                   <span className="text-xs text-slate-400">by {activity.createdBy?.name || "You"}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardCard>
  );
}
