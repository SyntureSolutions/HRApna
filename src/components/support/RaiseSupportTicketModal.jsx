"use client";
import { useState } from "react";
import { X, LifeBuoy, Loader2, AlertCircle } from "lucide-react";
import { SUPPORT_CATEGORIES, SUPPORT_PRIORITIES } from "@/lib/support/constants";
import { AttachmentPicker } from "./SupportTicketUI";

const EMPTY = { subject: "", category: "Technical Issue", priority: "Medium", description: "" };

export default function RaiseSupportTicketModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const reset = () => {
    setForm(EMPTY);
    setAttachments([]);
    setError("");
  };

  const handleClose = () => {
    if (submitting) return;
    reset();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) {
      setError("Please fill in the subject and description.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/support-tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, attachments }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to raise ticket");
      reset();
      onCreated(data.ticket);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = "w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center">
              <LifeBuoy className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Raise Support Ticket</h2>
              <p className="text-xs text-slate-500">Sent to the HR Apna platform team</p>
            </div>
          </div>
          <button type="button" onClick={handleClose} className="p-2 hover:bg-slate-100 rounded-lg" aria-label="Close">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Subject <span className="text-red-500">*</span></label>
            <input name="subject" value={form.subject} onChange={handleChange} maxLength={200} placeholder="Short summary of the issue" className={inputCls} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className={inputCls}>
                {SUPPORT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
              <select name="priority" value={form.priority} onChange={handleChange} className={inputCls}>
                {SUPPORT_PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description <span className="text-red-500">*</span></label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={6}
              maxLength={10000}
              placeholder="Describe the issue, steps to reproduce, affected employees/modules, etc."
              className={`${inputCls} resize-y`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Attachments <span className="text-slate-400 font-normal">(optional, max 10MB each)</span></label>
            <AttachmentPicker value={attachments} onChange={setAttachments} onUploadingChange={setUploading} />
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100">
          <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg">
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Submit Ticket
          </button>
        </div>
      </form>
    </div>
  );
}
