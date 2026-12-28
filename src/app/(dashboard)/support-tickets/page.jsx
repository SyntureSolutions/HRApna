"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LifeBuoy, Plus, Search, RefreshCw, Inbox, Clock, CheckCircle2, MessageCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/context/SessionContext";
import { SUPPORT_CATEGORIES, SUPPORT_PRIORITIES, SUPPORT_STATUSES } from "@/lib/support/constants";
import RaiseSupportTicketModal from "@/components/support/RaiseSupportTicketModal";
import { StatusBadge, PriorityBadge, formatDateTime } from "@/components/support/SupportTicketUI";

export default function SupportTicketsPage() {
  const { user } = useSession();
  const router = useRouter();
  const isSuperAdmin = user?.role === "super_admin";

  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (priority) params.set("priority", priority);
      if (category) params.set("category", category);
      if (debouncedSearch) params.set("search", debouncedSearch);
      const res = await fetch(`/api/support-tickets?${params}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load tickets");
      setTickets(data.tickets || []);
      setStats(data.stats || {});
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, priority, category, debouncedSearch]);

  useEffect(() => {
    if (user) fetchTickets();
  }, [user, fetchTickets]);

  const statCards = [
    { label: "Total Tickets", value: stats.total || 0, icon: Inbox, color: "from-indigo-500 to-violet-600" },
    { label: "Open", value: stats["Open"] || 0, icon: LifeBuoy, color: "from-blue-500 to-sky-500" },
    { label: "In Progress / Awaiting", value: (stats["In Progress"] || 0) + (stats["Awaiting Response"] || 0), icon: Clock, color: "from-amber-500 to-orange-500" },
    { label: "Resolved / Closed", value: (stats["Resolved"] || 0) + (stats["Closed"] || 0), icon: CheckCircle2, color: "from-emerald-500 to-teal-500" },
  ];

  // A ticket needs attention from whoever didn't send the last message
  const needsReply = (t) => {
    if (["Resolved", "Closed"].includes(t.status)) return false;
    const lastFromAdmin = t.lastSenderRole === "super_admin";
    return isSuperAdmin ? !lastFromAdmin : lastFromAdmin;
  };

  const selectCls = "bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-500";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center border border-indigo-200">
            <LifeBuoy className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Support Tickets</h1>
            <p className="text-slate-500 text-sm">
              {isSuperAdmin ? "Queries raised by organization admins & HR managers" : "Raise and track queries with the HR Apna platform team"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchTickets}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 px-4 py-2 rounded-lg text-sm text-slate-700 font-medium shadow-sm transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          {!isSuperAdmin && (
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition"
            >
              <Plus className="w-4 h-4" /> Raise Ticket
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5">
            <div className={`w-10 h-10 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center mb-3 shadow-sm`}>
              <card.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{card.value}</p>
            <p className="text-slate-500 text-sm mt-0.5 font-medium">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={isSuperAdmin ? "Search ticket no., subject, organization, raised by..." : "Search ticket no. or subject..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl pl-10 pr-4 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} className={selectCls} aria-label="Filter by priority">
            <option value="">All Priorities</option>
            {SUPPORT_PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectCls} aria-label="Filter by category">
            <option value="">All Categories</option>
            {SUPPORT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex gap-2 flex-wrap">
          {["", ...SUPPORT_STATUSES].map((s) => (
            <button
              key={s || "all"}
              onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition whitespace-nowrap ${
                status === s ? "bg-indigo-600 border-indigo-600 text-white shadow-sm" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {s || "All"} <span className="opacity-70">({s ? stats[s] || 0 : stats.total || 0})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Ticket No.</th>
                <th className="px-5 py-3">Subject</th>
                {isSuperAdmin && <th className="px-5 py-3">Organization</th>}
                <th className="px-5 py-3">Raised By</th>
                <th className="px-5 py-3">Priority</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Last Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && tickets.length === 0 ? (
                <tr><td colSpan={7} className="p-10 text-center text-slate-500"><Loader2 className="w-5 h-5 animate-spin inline mr-2" />Loading tickets...</td></tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-slate-500">
                    No tickets found.
                    {!isSuperAdmin && (
                      <button onClick={() => setModalOpen(true)} className="ml-1 text-indigo-600 font-medium hover:underline">Raise your first ticket</button>
                    )}
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t._id} onClick={() => router.push(`/support-tickets/${t._id}`)} className="hover:bg-slate-50/70 cursor-pointer transition-colors">
                    <td className="px-5 py-4 whitespace-nowrap">
                      <Link href={`/support-tickets/${t._id}`} onClick={(e) => e.stopPropagation()} className="font-mono font-semibold text-indigo-700 hover:underline">
                        {t.ticketNumber}
                      </Link>
                    </td>
                    <td className="px-5 py-4 max-w-xs">
                      <div className="font-semibold text-slate-900 truncate">{t.subject}</div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <span>{t.category}</span>
                        {t.messageCount > 0 && (
                          <span className="inline-flex items-center gap-0.5"><MessageCircle className="w-3 h-3" />{t.messageCount}</span>
                        )}
                        {needsReply(t) && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 font-semibold">Needs reply</span>
                        )}
                      </div>
                    </td>
                    {isSuperAdmin && <td className="px-5 py-4 text-slate-700">{t.organizationName}</td>}
                    <td className="px-5 py-4">
                      <div className="text-slate-800">{t.raisedBy?.name}</div>
                      <div className="text-xs text-slate-500">{t.raisedBy?.role === "org_admin" ? "Org Admin" : t.raisedBy?.role === "hr" ? "HR Manager" : "Admin"}</div>
                    </td>
                    <td className="px-5 py-4"><PriorityBadge priority={t.priority} /></td>
                    <td className="px-5 py-4"><StatusBadge status={t.status} /></td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-500">{formatDateTime(t.lastActivityAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <RaiseSupportTicketModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(ticket) => {
          setModalOpen(false);
          toast.success(`Ticket ${ticket.ticketNumber} raised successfully`, {
            description: "The platform team has been notified.",
          });
          router.push(`/support-tickets/${ticket._id}`);
        }}
      />
    </div>
  );
}
