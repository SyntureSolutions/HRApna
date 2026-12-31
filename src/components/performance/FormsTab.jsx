"use client";

import { useState } from "react";
import { ArrowLeft, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { totalWeightage, validateForm } from "@/lib/performance/scoring";
import { RATING_LABELS } from "@/lib/performance/constants";
import { api, Empty, ErrorBox, inputCls, Loading, Panel, primaryBtn, secondaryBtn, useApi } from "./ui";

const newKpi = () => ({ title: "", description: "", target: "", unit: "", direction: "higher", weightage: "" });
const newCategory = () => ({ title: "", weightage: "", questions: [{ text: "" }] });

const Field = ({ label, className = "", children }) => (
  <label className={`block ${className}`}>
    <span className="block text-xs font-semibold text-slate-600 mb-1">{label}</span>
    {children}
  </label>
);

function FormEditor({ initial, onClose, onSaved }) {
  const [form, setForm] = useState(initial || { title: "", description: "", kpis: [newKpi()], categories: [newCategory()] });
  const [saving, setSaving] = useState(false);
  const total = totalWeightage(form);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setAt = (key, i, patch) => set({ [key]: form[key].map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const removeAt = (key, i) => set({ [key]: form[key].filter((_, j) => j !== i) });

  const save = async () => {
    const { error } = validateForm(form);
    if (error) return toast.error(error);
    setSaving(true);
    try {
      await api(initial ? `/forms/${initial._id}` : "/forms", { method: initial ? "PUT" : "POST", body: form });
      toast.success("Appraisal form saved");
      onSaved();
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  };

  const removeBtn = (label, onClick) => (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="p-2 text-slate-400 hover:text-red-600 rounded-lg">
      <Trash2 className="w-4 h-4" />
    </button>
  );

  return (
    <div className="space-y-4">
      <button type="button" onClick={onClose} className="flex items-center gap-1 text-sm font-semibold text-indigo-600">
        <ArrowLeft className="w-4 h-4" /> Back to forms
      </button>

      <Panel title={initial ? "Edit appraisal form" : "New appraisal form"}
        subtitle={initial && "Changes apply to new review cycles. Existing cycles keep the version they were created with."}>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Form title"><input className={inputCls} maxLength={150} value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Sales Team Monthly Appraisal" /></Field>
          <Field label="Description (optional)"><input className={inputCls} maxLength={1000} value={form.description || ""} onChange={(e) => set({ description: e.target.value })} /></Field>
        </div>
      </Panel>

      <Panel title="KPIs" subtitle="Measurable targets. Employees enter the actual result."
        action={<button type="button" className={secondaryBtn} onClick={() => set({ kpis: [...form.kpis, newKpi()] })}><Plus className="w-4 h-4" /> Add KPI</button>}>
        <div className="space-y-4">
          {form.kpis.map((k, i) => (
            <div key={i} className="border border-slate-200 rounded-xl p-4 flex gap-2">
              <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 flex-1 min-w-0">
                <Field label="KPI name" className="col-span-2"><input className={inputCls} value={k.title} onChange={(e) => setAt("kpis", i, { title: e.target.value })} placeholder="e.g. Sales revenue" /></Field>
                <Field label="Target"><input type="number" min="0" step="any" className={inputCls} value={k.target} onChange={(e) => setAt("kpis", i, { target: e.target.value })} /></Field>
                <Field label="Unit"><input className={inputCls} value={k.unit || ""} onChange={(e) => setAt("kpis", i, { unit: e.target.value })} placeholder="₹, calls, %" /></Field>
                <Field label="Better when">
                  <select className={inputCls} value={k.direction} onChange={(e) => setAt("kpis", i, { direction: e.target.value })}>
                    <option value="higher">Higher</option>
                    <option value="lower">Lower</option>
                  </select>
                </Field>
                <Field label="Weightage %"><input type="number" min="1" max="100" className={inputCls} value={k.weightage} onChange={(e) => setAt("kpis", i, { weightage: e.target.value })} /></Field>
                <Field label="Description (optional)" className="col-span-2 lg:col-span-6"><input className={inputCls} value={k.description || ""} onChange={(e) => setAt("kpis", i, { description: e.target.value })} /></Field>
              </div>
              {removeBtn("Remove KPI", () => removeAt("kpis", i))}
            </div>
          ))}
          {!form.kpis.length && <p className="text-sm text-slate-500">No KPIs added.</p>}
        </div>
      </Panel>

      <Panel title="Categories and questions" subtitle="Each question is rated 1–5. A category's score is the average of its questions."
        action={<button type="button" className={secondaryBtn} onClick={() => set({ categories: [...form.categories, newCategory()] })}><Plus className="w-4 h-4" /> Add category</button>}>
        <div className="space-y-4">
          {form.categories.map((c, i) => (
            <div key={i} className="border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-end gap-3">
                <Field label="Category" className="flex-1 min-w-0"><input className={inputCls} value={c.title} onChange={(e) => setAt("categories", i, { title: e.target.value })} placeholder="e.g. Teamwork" /></Field>
                <Field label="Weightage %" className="w-28"><input type="number" min="1" max="100" className={inputCls} value={c.weightage} onChange={(e) => setAt("categories", i, { weightage: e.target.value })} /></Field>
                {removeBtn("Remove category", () => removeAt("categories", i))}
              </div>
              {c.questions.map((q, j) => (
                <div key={j} className="flex items-center gap-2 pl-4">
                  <span className="text-sm text-slate-500 w-5">{j + 1}.</span>
                  <input className={inputCls} aria-label={`Question ${j + 1}`} value={q.text} placeholder="Question"
                    onChange={(e) => setAt("categories", i, { questions: c.questions.map((x, n) => (n === j ? { ...x, text: e.target.value } : x)) })} />
                  <button type="button" aria-label="Remove question" className="p-2 text-slate-400 hover:text-red-600"
                    onClick={() => setAt("categories", i, { questions: c.questions.filter((_, n) => n !== j) })}><X className="w-4 h-4" /></button>
                </div>
              ))}
              <button type="button" className="ml-4 text-sm font-semibold text-indigo-600 flex items-center gap-1"
                onClick={() => setAt("categories", i, { questions: [...c.questions, { text: "" }] })}><Plus className="w-4 h-4" /> Add question</button>
            </div>
          ))}
          {!form.categories.length && <p className="text-sm text-slate-500">No categories added.</p>}
        </div>
      </Panel>

      <div className="sticky bottom-4 bg-white border border-slate-200 shadow-lg rounded-2xl p-4 pr-20 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm">
          <span className={`font-bold ${total === 100 ? "text-emerald-700" : "text-red-700"}`}>Total weightage: {total}%</span>
          <span className="text-slate-500"> {total === 100 ? "✓" : "(must be 100%)"}</span>
          <p className="text-xs text-slate-500 mt-0.5">Scale: {Object.entries(RATING_LABELS).map(([n, l]) => `${n} ${l}`).join(" · ")}</p>
        </div>
        <button type="button" className={primaryBtn} disabled={saving} onClick={save}>
          {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save form
        </button>
      </div>
    </div>
  );
}

export default function FormsTab() {
  const { data, error, loading, reload } = useApi("/forms");
  const [editing, setEditing] = useState(null); // null | "new" | form

  if (editing) {
    return <FormEditor initial={editing === "new" ? null : editing} onClose={() => setEditing(null)}
      onSaved={() => { setEditing(null); reload(); }} />;
  }

  const archive = async (form) => {
    if (!window.confirm(`Delete the form "${form.title}"? Existing review cycles are not affected.`)) return;
    try {
      await api(`/forms/${form._id}`, { method: "DELETE" });
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Panel title="Appraisal forms" subtitle="Reusable KPIs, questions and weightages"
      action={<button type="button" className={primaryBtn} onClick={() => setEditing("new")}><Plus className="w-4 h-4" /> New form</button>}>
      {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <Loading /> : !data.forms.length ? (
        <Empty title="No appraisal forms yet">Create a form first, then use it in a monthly review cycle.</Empty>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.forms.map((f) => (
            <div key={f._id} className="border border-slate-200 rounded-xl p-4 flex flex-col">
              <h3 className="font-semibold text-slate-900">{f.title}</h3>
              {f.description && <p className="text-sm text-slate-500 line-clamp-2">{f.description}</p>}
              <p className="text-sm text-slate-600 mt-2 mb-4">
                {f.kpis.length} KPIs · {f.categories.length} categories · {f.categories.reduce((a, c) => a + c.questions.length, 0)} questions
              </p>
              <div className="flex gap-2 mt-auto">
                <button type="button" className={secondaryBtn} onClick={() => setEditing(f)}><Pencil className="w-4 h-4" /> Edit</button>
                <button type="button" className={secondaryBtn} onClick={() => archive(f)}><Trash2 className="w-4 h-4" /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
