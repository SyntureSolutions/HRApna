"use client";
import { useRef, useState } from "react";
import { Paperclip, X, Loader2, FileText } from "lucide-react";
import { toast } from "sonner";

export const STATUS_STYLES = {
  "Open": "bg-blue-50 text-blue-700 border-blue-200",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
  "Awaiting Response": "bg-purple-50 text-purple-700 border-purple-200",
  "Resolved": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Closed": "bg-slate-100 text-slate-600 border-slate-200",
};

export const PRIORITY_STYLES = {
  Low: "bg-slate-50 text-slate-600 border-slate-200",
  Medium: "bg-sky-50 text-sky-700 border-sky-200",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Critical: "bg-red-50 text-red-700 border-red-200",
};

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${STATUS_STYLES[status] || STATUS_STYLES.Closed}`}>
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${PRIORITY_STYLES[priority] || PRIORITY_STYLES.Low}`}>
      {priority}
    </span>
  );
}

export function formatDateTime(d) {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

const formatSize = (b) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export function AttachmentList({ attachments }) {
  if (!attachments?.length) return null;
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {attachments.map((a, i) => (
        <a
          key={i}
          href={a.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs text-indigo-700 hover:bg-indigo-50 max-w-[220px]"
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{a.name || "Attachment"}</span>
        </a>
      ))}
    </div>
  );
}

/**
 * Uploads files to /api/support-tickets/upload as they are picked.
 * Controlled: `value` is the uploaded attachment array.
 */
export function AttachmentPicker({ value, onChange, onUploadingChange, max = 5 }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const setBusy = (b) => {
    setUploading(b);
    onUploadingChange?.(b);
  };

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    if (value.length + files.length > max) {
      toast.error(`You can attach up to ${max} files`);
      return;
    }

    setBusy(true);
    const uploaded = [];
    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} is larger than 10MB`);
        continue;
      }
      try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/support-tickets/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Upload failed");
        uploaded.push(data);
      } catch (err) {
        toast.error(`${file.name}: ${err.message}`);
      }
    }
    onChange([...value, ...uploaded]);
    setBusy(false);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        accept=".png,.jpg,.jpeg,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
        onChange={handleFiles}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading || value.length >= max}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Paperclip className="w-3.5 h-3.5" />}
          {uploading ? "Uploading..." : "Attach files"}
        </button>
        {value.map((a, i) => (
          <span key={i} className="inline-flex items-center gap-1.5 pl-2.5 pr-1 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 max-w-[220px]">
            <span className="truncate">{a.name}</span>
            <span className="text-slate-400 shrink-0">{formatSize(a.size)}</span>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="p-0.5 hover:bg-slate-200 rounded" aria-label={`Remove ${a.name}`}>
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
