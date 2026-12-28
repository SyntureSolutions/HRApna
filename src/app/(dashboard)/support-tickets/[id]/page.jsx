"use client";
import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, Copy, Loader2, Send, User, Shield, History, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/context/SessionContext";
import { SUPPORT_PRIORITIES, SUPPORT_STATUSES } from "@/lib/support/constants";
import { StatusBadge, PriorityBadge, AttachmentList, AttachmentPicker, formatDateTime } from "@/components/support/SupportTicketUI";

const ROLE_LABELS = { super_admin: "Super Admin", org_admin: "Org Admin", hr: "HR Manager", admin: "Admin" };

export default function SupportTicketDetailPage({ params }) {
  const { id } = use(params);
  const { user } = useSession();
  const isSuperAdmin = user?.role === "super_admin";

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [reply, setReply] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetchTicket = useCallback(async () => {
    try {
      const res = await fetch(`/api/support-tickets/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 404 || res.status === 400) setNotFound(true);
        throw new Error(data.message || "Failed to load ticket");
      }
      setTicket(data.ticket);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (user) fetchTicket();
  }, [user, fetchTicket]);

  const update = async (changes, successMsg) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/support-tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");
      setTicket(data.ticket);
      toast.success(successMsg);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/support-tickets/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: reply, attachments }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send reply");
      setTicket(data.ticket);
      setReply("");
      setAttachments([]);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-24 text-slate-500"><Loader2 className="w-5 h-5 animate-spin mr-2" />Loading ticket...</div>;
  }
  if (notFound || !ticket) {
    return (
      <div className="text-center py-24">
        <p className="text-slate-600 font-medium">Ticket not found or you don&apos;t have access to it.</p>
        <Link href="/support-tickets" className="text-indigo-600 text-sm font-medium hover:underline mt-2 inline-block">Back to tickets</Link>
      </div>
    );
  }

  const isClosed = ticket.status === "Closed";
  const canReopen = ["Resolved", "Closed"].includes(ticket.status);

  return (
    <div className="space-y-6 max-w-6xl">
      <Link href="/support-tickets" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 font-medium">
        <ArrowLeft className="w-4 h-4" /> All tickets
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conversation */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <button
                onClick={() => { navigator.clipboard?.writeText(ticket.ticketNumber); toast.success("Ticket number copied"); }}
                className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-lg hover:bg-indigo-100"
                title="Copy ticket number"
              >
                {ticket.ticketNumber} <Copy className="w-3.5 h-3.5" />
              </button>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
            <h1 className="text-xl font-bold text-slate-900 break-words">{ticket.subject}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Raised by {ticket.raisedBy?.name} ({ROLE_LABELS[ticket.raisedBy?.role] || ticket.raisedBy?.role}) · {formatDateTime(ticket.createdAt)}
            </p>
            <div className="mt-4 p-4 bg-slate-50 rounded-xl text-sm text-slate-800 whitespace-pre-wrap break-words">{ticket.description}</div>
            <AttachmentList attachments={ticket.attachments} />
          </div>

          <div className="space-y-3">
            {ticket.messages.map((m) => {
              const fromAdmin = m.sender?.role === "super_admin";
              return (
                <div key={m._id} className={`flex ${fromAdmin ? "justify-start" : "justify-end"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 border ${fromAdmin ? "bg-indigo-50 border-indigo-100" : "bg-white border-slate-200"}`}>
                    <div className="flex items-center gap-2 text-xs mb-1">
                      {fromAdmin ? <Shield className="w-3.5 h-3.5 text-indigo-600" /> : <User className="w-3.5 h-3.5 text-slate-500" />}
                      <span className="font-semibold text-slate-800">{fromAdmin ? `${m.sender?.name} · HR Apna Support` : m.sender?.name}</span>
                      <span className="text-slate-400">{formatDateTime(m.createdAt)}</span>
                    </div>
                    <p className="text-sm text-slate-800 whitespace-pre-wrap break-words">{m.message}</p>
                    <AttachmentList attachments={m.attachments} />
                  </div>
                </div>
              );
            })}
            {ticket.messages.length === 0 && (
              <p className="text-center text-sm text-slate-400 py-4">
                {isSuperAdmin ? "No replies yet. Respond to the organization below." : "No replies yet. The platform team will respond here."}
              </p>
            )}
          </div>

          {isClosed ? (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-600 flex items-center justify-between gap-3">
              <span>This ticket is closed. Reopen it to continue the conversation.</span>
              <button
                onClick={() => update({ status: "Open" }, "Ticket reopened")}
                disabled={updating}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-medium hover:bg-slate-100"
              >
                <RotateCcw className="w-4 h-4" /> Reopen
              </button>
            </div>
          ) : (
            <form onSubmit={sendReply} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 space-y-3">
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                rows={4}
                maxLength={10000}
                placeholder={isSuperAdmin ? "Write a reply to the organization..." : "Add more details or reply to support..."}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none resize-y"
              />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <AttachmentPicker value={attachments} onChange={setAttachments} onUploadingChange={setUploading} />
                <button
                  type="submit"
                  disabled={sending || uploading || !reply.trim()}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 shrink-0"
                >
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send Reply
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-4">
            <h3 className="font-semibold text-slate-900">Ticket Details</h3>

            {isSuperAdmin ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Status</label>
                  <select
                    value={ticket.status}
                    disabled={updating}
                    onChange={(e) => update({ status: e.target.value }, `Status changed to ${e.target.value}`)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  >
                    {SUPPORT_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Priority</label>
                  <select
                    value={ticket.priority}
                    disabled={updating}
                    onChange={(e) => update({ priority: e.target.value }, `Priority changed to ${e.target.value}`)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  >
                    {SUPPORT_PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                {!isClosed && (
                  <button
                    onClick={() => { if (confirm("Close this ticket? You can reopen it later.")) update({ status: "Closed" }, "Ticket closed"); }}
                    disabled={updating}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <XCircle className="w-4 h-4" /> {ticket.status === "Resolved" ? "Confirm & Close" : "Close Ticket"}
                  </button>
                )}
                {canReopen && (
                  <button
                    onClick={() => update({ status: "Open" }, "Ticket reopened")}
                    disabled={updating}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="w-4 h-4" /> Reopen Ticket
                  </button>
                )}
              </div>
            )}

            <dl className="text-sm space-y-3 pt-2 border-t border-slate-100">
              {isSuperAdmin && (
                <div>
                  <dt className="text-xs text-slate-500">Organization</dt>
                  <dd className="font-medium text-slate-800 flex items-center gap-1.5"><Building2 className="w-4 h-4 text-slate-400" />{ticket.organizationName}</dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-slate-500">Raised By</dt>
                <dd className="font-medium text-slate-800">{ticket.raisedBy?.name}</dd>
                {ticket.raisedBy?.email && <dd className="text-xs text-slate-500 break-all">{ticket.raisedBy.email}</dd>}
              </div>
              <div><dt className="text-xs text-slate-500">Category</dt><dd className="font-medium text-slate-800">{ticket.category}</dd></div>
              <div><dt className="text-xs text-slate-500">Created</dt><dd className="text-slate-800">{formatDateTime(ticket.createdAt)}</dd></div>
              <div><dt className="text-xs text-slate-500">First Response</dt><dd className="text-slate-800">{formatDateTime(ticket.firstResponseAt)}</dd></div>
              {ticket.resolvedAt && <div><dt className="text-xs text-slate-500">Resolved</dt><dd className="text-slate-800">{formatDateTime(ticket.resolvedAt)}</dd></div>}
              {ticket.closedAt && <div><dt className="text-xs text-slate-500">Closed</dt><dd className="text-slate-800">{formatDateTime(ticket.closedAt)}</dd></div>}
            </dl>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2 mb-3"><History className="w-4 h-4 text-slate-400" /> Activity</h3>
            <ol className="space-y-3 border-l-2 border-slate-100 pl-4">
              {[...ticket.history].reverse().map((h, i) => (
                <li key={i} className="text-xs">
                  <p className="text-slate-700">
                    <span className="font-semibold">{h.by?.name}</span>{" "}
                    {h.action === "created" ? "raised the ticket" : (
                      <>changed {h.action} from <b>{h.from}</b> to <b>{h.to}</b></>
                    )}
                  </p>
                  <p className="text-slate-400">{formatDateTime(h.at)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
