"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  X, ArrowLeft, Send, Loader2, Plus, ChevronRight, MessageCircle,
  RotateCcw, ExternalLink, LifeBuoy, CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { SUPPORT_CATEGORIES, SUPPORT_PRIORITIES } from "@/lib/support/constants";
import { StatusBadge, AttachmentList, AttachmentPicker } from "./SupportTicketUI";

const isAwaitingYou = (t) => t.lastSenderRole === "super_admin" && !["Resolved", "Closed"].includes(t.status);

const timeLabel = (d) =>
  new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

/**
 * Floating "?" help button + chat-style support panel for Org Admin / HR.
 * Talks to the same /api/support-tickets endpoints as the full pages.
 */
export default function SupportChatWidget({ user }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("home"); // home | new | chat
  const [activeId, setActiveId] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  const fetchTickets = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetch("/api/support-tickets", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setTickets(data.tickets || []);
    } catch { }
    setLoadingList(false);
  }, []);

  // Keep the badge fresh even when the panel is closed
  useEffect(() => {
    fetchTickets();
    const i = setInterval(fetchTickets, 60000);
    return () => clearInterval(i);
  }, [fetchTickets]);

  useEffect(() => {
    if (open && view === "home") fetchTickets();
  }, [open, view, fetchTickets]);

  // The full ticket pages already cover this
  if (pathname?.startsWith("/support-tickets")) return null;

  const awaitingCount = tickets.filter(isAwaitingYou).length;
  const firstName = user?.personalDetails?.firstName || user?.name?.split(" ")[0] || "there";

  const openChat = (id) => {
    setActiveId(id);
    setView("chat");
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="fixed z-[60] bottom-24 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[380px] h-[min(600px,calc(100vh-8rem))] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            {view === "home" && (
              <HomeView
                firstName={firstName}
                tickets={tickets}
                loading={loadingList}
                onNew={() => setView("new")}
                onOpen={openChat}
                onClose={() => setOpen(false)}
              />
            )}
            {view === "new" && (
              <NewTicketView
                onBack={() => setView("home")}
                onCreated={(t) => {
                  toast.success(`Ticket ${t.ticketNumber} raised`, { description: "Our team has been notified." });
                  fetchTickets();
                  openChat(t._id);
                }}
              />
            )}
            {view === "chat" && activeId && (
              <ChatView id={activeId} onBack={() => setView("home")} />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="group fixed z-[60] bottom-6 right-4 sm:right-6 flex items-center gap-3">
        {!open && (
          <span className="pointer-events-none select-none px-3 py-1.5 rounded-full bg-white text-sm font-semibold text-slate-800 shadow-lg border border-slate-200 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">
            Need help?
          </span>
        )}
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close support chat" : "Need help? Open support chat"}
          className="relative w-14 h-14 rounded-full bg-gradient-to-br from-wa-primary to-wa-violet text-white shadow-lg shadow-wa-primary/40 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
        >
          {open ? <X className="w-6 h-6" /> : <span className="text-2xl font-black leading-none">?</span>}
          {!open && awaitingCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center border-2 border-white">
              {awaitingCount}
            </span>
          )}
        </button>
      </div>
    </>
  );
}

function PanelHeader({ title, subtitle, onBack, onClose, right }) {
  return (
    <div className="shrink-0 bg-gradient-to-r from-wa-night to-wa-primary text-white px-4 py-3 flex items-center gap-2">
      {onBack && (
        <button onClick={onBack} className="p-1.5 -ml-1 rounded-lg hover:bg-white/15" aria-label="Back">
          <ArrowLeft className="w-5 h-5" />
        </button>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-bold truncate">{title}</p>
        {subtitle && <p className="text-xs text-white/75 truncate">{subtitle}</p>}
      </div>
      {right}
      {onClose && (
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/15" aria-label="Close">
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

function HomeView({ firstName, tickets, loading, onNew, onOpen, onClose }) {
  const active = tickets.filter((t) => t.status !== "Closed");
  const recent = [...active, ...tickets.filter((t) => t.status === "Closed")].slice(0, 20);

  return (
    <>
      <div className="shrink-0 bg-gradient-to-br from-wa-night via-wa-deep to-wa-primary text-white px-5 pt-5 pb-8 relative">
        <button onClick={onClose} className="absolute top-3 right-3 p-1.5 rounded-lg hover:bg-white/15" aria-label="Close">
          <X className="w-5 h-5" />
        </button>
        <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center mb-3">
          <LifeBuoy className="w-5 h-5" />
        </div>
        <p className="text-xl font-bold">Hi {firstName} 👋</p>
        <p className="text-sm text-white/80">How can we help you today?</p>
      </div>

      <div className="flex-1 overflow-y-auto -mt-4 px-4 pb-4 space-y-3">
        <button
          onClick={onNew}
          className="w-full bg-white rounded-xl shadow-md border border-slate-100 p-4 flex items-center gap-3 text-left hover:border-indigo-200 transition"
        >
          <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center shrink-0">
            <Plus className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-slate-900 text-sm">Raise a new ticket</p>
            <p className="text-xs text-slate-500">We usually reply within a few hours</p>
          </div>
          <Send className="w-4 h-4 text-indigo-600" />
        </button>

        <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Your conversations</p>
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />}
          </div>
          {recent.length === 0 && !loading ? (
            <p className="text-sm text-slate-400 text-center py-6">No tickets yet</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((t) => (
                <li key={t._id}>
                  <button onClick={() => onOpen(t._id)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50">
                    <div className="relative shrink-0">
                      <MessageCircle className="w-5 h-5 text-slate-400" />
                      {isAwaitingYou(t) && <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm truncate ${isAwaitingYou(t) ? "font-bold text-slate-900" : "font-medium text-slate-800"}`}>{t.subject}</p>
                      <p className="text-[11px] text-slate-500 font-mono">{t.ticketNumber} · {timeLabel(t.lastActivityAt)}</p>
                    </div>
                    <StatusBadge status={t.status} />
                    <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link href="/support-tickets" className="flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-600 hover:underline py-1">
          View all tickets <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
    </>
  );
}

function NewTicketView({ onBack, onCreated }) {
  const [form, setForm] = useState({ subject: "", category: "Technical Issue", priority: "Medium", description: "" });
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) {
      toast.error("Please add a subject and describe the issue");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/support-tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, attachments }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to raise ticket");
      onCreated(data.ticket);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none";

  return (
    <>
      <PanelHeader title="New ticket" subtitle="HR Apna Support" onBack={onBack} />
      <form onSubmit={submit} className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/60">
          <div className="max-w-[85%] bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-sm text-slate-700 shadow-sm">
            Tell us what&apos;s going on and we&apos;ll get back to you. You&apos;ll get a ticket number instantly.
          </div>
          <input name="subject" value={form.subject} onChange={handleChange} maxLength={200} placeholder="Subject" className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <select name="category" value={form.category} onChange={handleChange} className={inputCls} aria-label="Category">
              {SUPPORT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select name="priority" value={form.priority} onChange={handleChange} className={inputCls} aria-label="Priority">
              {SUPPORT_PRIORITIES.map((p) => <option key={p} value={p}>{p} priority</option>)}
            </select>
          </div>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={6}
            maxLength={10000}
            placeholder="Describe the issue…"
            className={`${inputCls} resize-none`}
          />
          <AttachmentPicker value={attachments} onChange={setAttachments} onUploadingChange={setUploading} />
        </div>
        <div className="shrink-0 p-3 border-t border-slate-100">
          <button
            type="submit"
            disabled={submitting || uploading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Submit ticket
          </button>
        </div>
      </form>
    </>
  );
}

function ChatView({ id, onBack }) {
  const [ticket, setTicket] = useState(null);
  const [reply, setReply] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);
  const bottomRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/support-tickets/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setTicket(data.ticket);
    } catch { }
  }, [id]);

  useEffect(() => {
    load();
    const i = setInterval(load, 10000);
    return () => clearInterval(i);
  }, [load]);

  const itemCount = ticket ? ticket.messages.length + ticket.history.length : 0;
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [itemCount]);

  const send = async () => {
    if (!reply.trim() || sending || uploading) return;
    setSending(true);
    try {
      const res = await fetch(`/api/support-tickets/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: reply, attachments }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send");
      setTicket(data.ticket);
      setReply("");
      setAttachments([]);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  const setStatus = async (status) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/support-tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");
      setTicket(data.ticket);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (!ticket) {
    return (
      <>
        <PanelHeader title="Loading…" onBack={onBack} />
        <div className="flex-1 flex items-center justify-center"><Loader2 className="w-5 h-5 animate-spin text-slate-400" /></div>
      </>
    );
  }

  // Merge replies and status changes into one timeline
  const timeline = [
    ...ticket.messages.map((m) => ({ kind: "msg", at: m.createdAt, m })),
    ...ticket.history.filter((h) => h.action === "status").map((h) => ({ kind: "event", at: h.at, h })),
  ].sort((a, b) => new Date(a.at) - new Date(b.at));

  return (
    <>
      <PanelHeader
        title={ticket.subject}
        subtitle={`${ticket.ticketNumber} · ${ticket.status}`}
        onBack={onBack}
        right={
          <Link href={`/support-tickets/${ticket._id}`} className="p-1.5 rounded-lg hover:bg-white/15" aria-label="Open full view" title="Open full view">
            <ExternalLink className="w-4 h-4" />
          </Link>
        }
      />

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/60">
        <p className="text-center text-[11px] text-slate-400">{timeLabel(ticket.createdAt)}</p>
        <Bubble mine name="You" at={ticket.createdAt} text={ticket.description} attachments={ticket.attachments} />

        {timeline.map((item, i) =>
          item.kind === "event" ? (
            <p key={i} className="text-center text-[11px] text-slate-400">
              {item.h.by?.role === "super_admin" ? "Support" : item.h.by?.name} marked this <b className="text-slate-500">{item.h.to}</b>
            </p>
          ) : (
            <Bubble
              key={i}
              mine={item.m.sender?.role !== "super_admin"}
              name={item.m.sender?.role === "super_admin" ? `${item.m.sender?.name} · Support` : item.m.sender?.name}
              at={item.m.createdAt}
              text={item.m.message}
              attachments={item.m.attachments}
            />
          )
        )}

        {ticket.messages.length === 0 && (
          <div className="max-w-[85%] bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-sm text-slate-600 shadow-sm">
            Thanks! Your ticket <b className="font-mono">{ticket.ticketNumber}</b> has been received. Our team will reply here.
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {ticket.status === "Closed" ? (
        <div className="shrink-0 p-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
          This ticket is closed.
          <button onClick={() => setStatus("Open")} disabled={updating} className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg font-medium text-slate-700 hover:bg-slate-50">
            <RotateCcw className="w-3.5 h-3.5" /> Reopen
          </button>
        </div>
      ) : (
        <div className="shrink-0 border-t border-slate-100 p-3 space-y-2">
          {ticket.status === "Resolved" && (
            <div className="flex items-center justify-between gap-2 text-xs bg-emerald-50 text-emerald-700 rounded-lg px-3 py-2">
              <span>Marked resolved. Reply to reopen.</span>
              <button onClick={() => setStatus("Closed")} disabled={updating} className="inline-flex items-center gap-1 font-semibold hover:underline shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" /> Close ticket
              </button>
            </div>
          )}
          <div className="flex items-end gap-2">
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              maxLength={10000}
              placeholder="Type a message…"
              className="flex-1 max-h-28 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none resize-none"
            />
            <button
              onClick={send}
              disabled={sending || uploading || !reply.trim()}
              className="w-9 h-9 shrink-0 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-40"
              aria-label="Send"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <AttachmentPicker value={attachments} onChange={setAttachments} onUploadingChange={setUploading} />
        </div>
      )}
    </>
  );
}

function Bubble({ mine, name, at, text, attachments }) {
  return (
    <div className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm whitespace-pre-wrap break-words shadow-sm ${
          mine ? "bg-indigo-600 text-white rounded-tr-sm" : "bg-white border border-slate-200 text-slate-800 rounded-tl-sm"
        }`}
      >
        {text}
      </div>
      {attachments?.length > 0 && <div className="max-w-[85%]"><AttachmentList attachments={attachments} /></div>}
      <span className="text-[10px] text-slate-400 mt-1 px-1">{name} · {timeLabel(at)}</span>
    </div>
  );
}
