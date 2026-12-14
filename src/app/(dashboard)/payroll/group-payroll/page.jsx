"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import {
    Building2, Upload, Users, Play, BarChart3, Loader2, Trash2, Lock, Unlock, ChevronRight, Save, AlertTriangle, CheckCircle2,
} from "lucide-react";
import GroupReports from "@/components/group-payroll/GroupReports";
import { MONTHS, inr } from "@/components/group-payroll/exporters";

const PT_STATES = [
    ["MH", "Maharashtra"], ["KA", "Karnataka"], ["GJ", "Gujarat"], ["WB", "West Bengal"], ["TS", "Telangana"],
    ["MP", "Madhya Pradesh"], ["AS", "Assam"], ["EMPLOYEE_STATE", "Employee's own state"], ["NONE", "No PT"],
];
// Per-employee PT override ('' = follow the entity setting)
const EMP_PT_STATES = [["", "Same as entity"], ...PT_STATES.filter(([c]) => c !== "EMPLOYEE_STATE")];
const PF_RULES = [
    ["cap25000", "PF capped ₹25,000"], ["cap15500", "PF capped ₹15,500"], ["cap15000", "PF capped ₹15,000"],
    ["actual", "PF on actual basic"], ["none", "No PF"],
];
const TABS = [
    { id: "import", label: "1. Import Sheet", icon: Upload },
    { id: "entities", label: "2. Entities & Employees", icon: Users },
    { id: "run", label: "3. Run Payroll", icon: Play },
    { id: "reports", label: "4. Reports & Payslips", icon: BarChart3 },
];
const now = new Date();
const YEARS = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

async function api(url, options = {}) {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) throw new Error(data.error || data.message || "Request failed");
    return data;
}

function Card({ title, subtitle, children, right }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-5">
                <div>
                    <h2 className="text-lg font-black text-slate-900">{title}</h2>
                    {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
                </div>
                <div className="ml-auto">{right}</div>
            </div>
            <div className="p-5">{children}</div>
        </div>
    );
}

function MonthYear({ month, year, onMonth, onYear }) {
    return (
        <div className="flex gap-2">
            <select value={month} onChange={e => onMonth(Number(e.target.value))} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold">
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
            <select value={year} onChange={e => onYear(Number(e.target.value))} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold">
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
        </div>
    );
}

export default function GroupPayrollPage() {
    const [tab, setTab] = useState("import");
    const [groups, setGroups] = useState([]);
    const [groupId, setGroupId] = useState("");
    const [organization, setOrganization] = useState(null);
    const [loadingGroups, setLoadingGroups] = useState(true);

    const group = useMemo(() => groups.find(g => g._id === groupId) || null, [groups, groupId]);

    const loadGroups = useCallback(async (selectId) => {
        try {
            setLoadingGroups(true);
            const data = await api("/api/group-payroll/groups");
            setGroups(data.groups);
            setOrganization(data.organization || null);
            const next = selectId || (data.groups.find(g => g._id === groupId) ? groupId : data.groups[0]?._id) || "";
            setGroupId(next);
            if (!next) setTab("import");
        } catch (e) {
            toast.error(e.message);
        } finally {
            setLoadingGroups(false);
        }
    }, [groupId]);

    useEffect(() => { loadGroups(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const deleteGroup = async () => {
        if (!group) return;
        if (!confirm(`Delete "${group.name}" with all its entities, employees, payroll runs and payslips?\n\nOnly this demo group is deleted – your main HRMS data is not touched.`)) return;
        try {
            await api(`/api/group-payroll/groups/${group._id}`, { method: "DELETE" });
            toast.success("Group deleted");
            setGroupId("");
            loadGroups("");
        } catch (e) { toast.error(e.message); }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="mx-auto max-w-7xl space-y-6">
                {/* Header */}
                <div className="flex flex-wrap items-center gap-4">
                    <div>
                        <h1 className="flex items-center gap-3 text-2xl font-black text-slate-900">
                            <Building2 className="h-8 w-8 rounded-xl bg-indigo-100 p-1.5 text-indigo-600" />
                            Group Payroll (Import)
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Import a multi-entity salary sheet → run payroll in one click → PF ECR, ESIC ECR, PT return, JV & payslips.
                            Kept separate from your main HRMS data.
                        </p>
                        {organization && (
                            <p className="mt-1 text-sm font-semibold text-indigo-700">
                                Organization: {organization.name}
                                {group && <> → {group.name} → {group.entities.length} entities → {group.employeeCount} employees</>}
                            </p>
                        )}
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                        {loadingGroups ? <Loader2 className="h-5 w-5 animate-spin text-indigo-600" /> : groups.length > 0 && (
                            <>
                                <select value={groupId} onChange={e => setGroupId(e.target.value)}
                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
                                    {groups.map(g => <option key={g._id} value={g._id}>{g.name} ({g.employeeCount})</option>)}
                                </select>
                                <button onClick={deleteGroup} title="Delete this group"
                                    className="rounded-xl border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50">
                                    <Trash2 size={18} />
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2">
                    {TABS.map(t => {
                        const disabled = t.id !== "import" && !group;
                        return (
                            <button key={t.id} disabled={disabled} onClick={() => setTab(t.id)}
                                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-40 ${tab === t.id ? "bg-indigo-600 text-white shadow" : "text-slate-600 hover:bg-slate-100"}`}>
                                <t.icon size={16} /> {t.label}
                            </button>
                        );
                    })}
                </div>

                {tab === "import" && (
                    <ImportTab groups={groups} currentGroupId={groupId}
                        onImported={(id) => { loadGroups(id); setTab("entities"); }} />
                )}
                {tab === "entities" && group && <HierarchyTree organization={organization} group={group} />}
                {tab === "entities" && group && <EntitiesTab group={group} onChanged={() => loadGroups(group._id)} />}
                {tab === "run" && group && <RunTab group={group} onRun={() => loadGroups(group._id)} goReports={() => setTab("reports")} />}
                {tab === "reports" && group && <ReportsTab group={group} />}
            </div>
        </div>
    );
}

/* ====================================================================== */
/* HIERARCHY: Organization → Group → Entities → Employees                 */
/* ====================================================================== */
function HierarchyTree({ organization, group }) {
    const node = "rounded-xl border px-4 py-2 text-sm font-bold";
    return (
        <Card title="Hierarchy" subtitle="Who this payroll belongs to. Only users of this organization can see it.">
            <div className="space-y-3">
                <div className={`${node} inline-flex items-center gap-2 border-slate-300 bg-slate-800 text-white`}>
                    <Building2 size={16} /> {organization?.name || "Your organization"}
                    <span className="font-normal text-slate-300">(main org – login)</span>
                </div>
                <div className="ml-6 border-l-2 border-indigo-200 pl-6">
                    <div className={`${node} inline-flex items-center gap-2 border-indigo-200 bg-indigo-600 text-white`}>
                        <Building2 size={16} /> {group.name}
                        <span className="font-normal text-indigo-100">(group · {group.employeeCount} employees)</span>
                    </div>
                    <div className="ml-6 mt-3 grid gap-2 border-l-2 border-indigo-100 pl-6 sm:grid-cols-2 lg:grid-cols-3">
                        {group.entities.map(e => (
                            <div key={e._id} className={`${node} border-slate-200 bg-white text-slate-800`}>
                                {e.name}
                                <div className="text-xs font-normal text-slate-500">
                                    {e.employeeCount} employees · PT {e.ptState} · PF {e.pfEnabled !== false ? "on" : "off"} · ESIC {e.esicEnabled !== false ? "on" : "off"}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Card>
    );
}

/* ====================================================================== */
/* 1. IMPORT                                                              */
/* ====================================================================== */
function ImportTab({ groups, currentGroupId, onImported }) {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [target, setTarget] = useState("new");
    const [groupName, setGroupName] = useState("");
    const [month, setMonth] = useState(now.getMonth() + 1);
    const [year, setYear] = useState(now.getFullYear());
    const [busy, setBusy] = useState(false);

    useEffect(() => { if (currentGroupId) setTarget(currentGroupId); }, [currentGroupId]);

    const send = async (mode) => {
        if (!file) return toast.error("Choose the salary sheet first");
        const fd = new FormData();
        fd.append("file", file);
        fd.append("mode", mode);
        if (mode === "commit") {
            fd.append("month", month);
            fd.append("year", year);
            if (target !== "new") fd.append("groupId", target);
            else if (groupName.trim()) fd.append("groupName", groupName.trim());
        }
        try {
            setBusy(true);
            const data = await api("/api/group-payroll/import", { method: "POST", body: fd });
            if (mode === "preview") {
                setPreview(data.summary);
                if (data.summary.month) setMonth(data.summary.month);
                if (data.summary.year) setYear(data.summary.year);
                setGroupName(data.summary.groupName);
            } else {
                toast.success(`Imported: ${data.summary.created} new, ${data.summary.updated} updated employees`);
                setPreview(null);
                setFile(null);
                onImported(data.groupId);
            }
        } catch (e) {
            toast.error(e.message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <Card title="Import Salary Sheet" subtitle="Upload the client's sheet. Each entity block (e.g. BORA EXIM PRIVATE LIMITED) becomes an entity; each row becomes an employee with its salary structure.">
            <div className="flex flex-wrap items-center gap-3">
                <input type="file" accept=".xlsx,.xls"
                    onChange={e => { setFile(e.target.files?.[0] || null); setPreview(null); }}
                    className="text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-bold file:text-indigo-700" />
                <button onClick={() => send("preview")} disabled={!file || busy}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50">
                    {busy && !preview ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} Read Sheet
                </button>
            </div>

            {preview && (
                <div className="mt-6 space-y-5">
                    <div className="grid gap-4 md:grid-cols-3">
                        <div>
                            <label className="mb-1 block text-sm font-bold text-slate-700">Import into</label>
                            <select value={target} onChange={e => setTarget(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold">
                                <option value="new">➕ New group</option>
                                {groups.map(g => <option key={g._id} value={g._id}>{g.name}</option>)}
                            </select>
                        </div>
                        {target === "new" && (
                            <div>
                                <label className="mb-1 block text-sm font-bold text-slate-700">Group name</label>
                                <input value={groupName} onChange={e => setGroupName(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
                            </div>
                        )}
                        <div>
                            <label className="mb-1 block text-sm font-bold text-slate-700">Payroll month of this sheet</label>
                            <MonthYear month={month} year={year} onMonth={setMonth} onYear={setYear} />
                        </div>
                    </div>

                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm text-indigo-900">
                        Sheet <b>{preview.sheetName}</b>: <b>{preview.entities.length}</b> entities, <b>{preview.totalEmployees}</b> employees.
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-slate-100">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                                    <th className="p-3">Entity</th><th className="p-3 text-right">Employees</th>
                                    <th className="p-3">ESIC</th><th className="p-3 text-right">Salary (sheet)</th><th className="p-3 text-right">Net Pay (sheet)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {preview.entities.map(e => (
                                    <tr key={e.name}>
                                        <td className="p-3 font-bold text-slate-800">{e.name}</td>
                                        <td className="p-3 text-right">{e.employees}</td>
                                        <td className="p-3">{e.esicEnabled ? "Yes" : "No"}</td>
                                        <td className="p-3 text-right font-mono">{inr(e.grossTotal)}</td>
                                        <td className="p-3 text-right font-mono">{inr(e.netTotal)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {preview.warnings.length > 0 && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                            <p className="mb-1 flex items-center gap-2 font-bold"><AlertTriangle size={16} /> {preview.warnings.length} note(s)</p>
                            <ul className="list-disc pl-5">{preview.warnings.map(w => <li key={w}>{w}</li>)}</ul>
                        </div>
                    )}

                    <button onClick={() => send("commit")} disabled={busy}
                        className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">
                        {busy ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                        Import {preview.totalEmployees} employees
                    </button>
                </div>
            )}
        </Card>
    );
}

/* ====================================================================== */
/* 2. ENTITIES & EMPLOYEES (hierarchy)                                    */
/* ====================================================================== */
function EntitiesTab({ group, onChanged }) {
    const [entities, setEntities] = useState(group.entities);
    const [employees, setEmployees] = useState([]);
    const [openEntity, setOpenEntity] = useState(null);
    const [saving, setSaving] = useState(false);
    const [edits, setEdits] = useState({});

    useEffect(() => { setEntities(group.entities); }, [group]);
    useEffect(() => {
        api(`/api/group-payroll/groups/${group._id}`).then(d => setEmployees(d.employees)).catch(e => toast.error(e.message));
    }, [group._id]);

    const updateEntity = (id, patch) => setEntities(list => list.map(e => (e._id === id ? { ...e, ...patch } : e)));

    const saveEntities = async () => {
        try {
            setSaving(true);
            await api(`/api/group-payroll/groups/${group._id}`, {
                method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entities }),
            });
            toast.success("Entity settings saved. Re-run payroll to apply.");
            onChanged();
        } catch (e) { toast.error(e.message); } finally { setSaving(false); }
    };

    const saveEmployee = async (emp) => {
        const patch = edits[emp._id];
        if (!patch) return;
        try {
            const d = await api(`/api/group-payroll/employees/${emp._id}`, {
                method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch),
            });
            setEmployees(list => list.map(x => (x._id === emp._id ? d.employee : x)));
            setEdits(m => { const n = { ...m }; delete n[emp._id]; return n; });
            toast.success(`${emp.name} saved`);
        } catch (e) { toast.error(e.message); }
    };

    const val = (emp, k) => (edits[emp._id]?.[k] !== undefined ? edits[emp._id][k] : emp[k]);
    const setVal = (emp, k, v) => setEdits(m => ({ ...m, [emp._id]: { ...(m[emp._id] || {}), [k]: v } }));

    const entityEmployees = employees.filter(e => e.entityId === openEntity);

    return (
        <div className="space-y-6">
            <Card
                title={`${group.name}`}
                subtitle={`Hierarchy: Group → ${entities.length} entities → ${group.employeeCount} employees. Set PT state and PF/ESIC per entity.`}
                right={
                    <button onClick={saveEntities} disabled={saving}
                        className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50">
                        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save entity settings
                    </button>
                }
            >
                <div className="overflow-x-auto rounded-2xl border border-slate-100">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                                <th className="p-3">Entity</th><th className="p-3 text-right">Employees</th>
                                <th className="p-3">PT State</th><th className="p-3">PF</th><th className="p-3">ESIC</th><th className="p-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {entities.map(e => (
                                <tr key={e._id} className={openEntity === e._id ? "bg-indigo-50/50" : ""}>
                                    <td className="p-3 font-bold text-slate-800">{e.name}</td>
                                    <td className="p-3 text-right">{group.entities.find(x => x._id === e._id)?.employeeCount ?? 0}</td>
                                    <td className="p-3">
                                        <select value={e.ptState} onChange={ev => updateEntity(e._id, { ptState: ev.target.value })}
                                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm">
                                            {PT_STATES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
                                        </select>
                                    </td>
                                    <td className="p-3"><input type="checkbox" checked={e.pfEnabled !== false} onChange={ev => updateEntity(e._id, { pfEnabled: ev.target.checked })} /></td>
                                    <td className="p-3"><input type="checkbox" checked={e.esicEnabled !== false} onChange={ev => updateEntity(e._id, { esicEnabled: ev.target.checked })} /></td>
                                    <td className="p-3 text-right">
                                        <button onClick={() => setOpenEntity(openEntity === e._id ? null : e._id)}
                                            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50">
                                            Employees <ChevronRight size={14} className={openEntity === e._id ? "rotate-90" : ""} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {openEntity && (
                <Card
                    title={`Employees – ${entities.find(e => e._id === openEntity)?.name}`}
                    subtitle="PT State: 'Same as entity' uses the entity's PT setting; pick a state only for employees who should pay PT of a different state. UAN / ESIC No. show N/A until filled. Gender is needed for Maharashtra PT (women up to ₹25,000 pay no PT)."
                >
                    <div className="overflow-x-auto rounded-2xl border border-slate-100">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                                    {["Code", "Name", "Gender", "State", "PT State", "UAN", "ESIC No.", "PF Rule", "ESIC", "Fixed Gross", "Total Basic", ""].map(h => (
                                        <th key={h} className="whitespace-nowrap p-3">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {entityEmployees.map(emp => (
                                    <tr key={emp._id}>
                                        <td className="p-2 font-bold">{emp.empCode}</td>
                                        <td className="whitespace-nowrap p-2">{emp.name}</td>
                                        <td className="p-2">
                                            <select value={val(emp, "gender") || ""} onChange={e => setVal(emp, "gender", e.target.value)}
                                                className={`rounded-lg border px-1 py-1 text-xs ${!val(emp, "gender") ? "border-amber-300 bg-amber-50" : "border-slate-200"}`}>
                                                <option value="">?</option><option value="M">M</option><option value="F">F</option>
                                            </select>
                                        </td>
                                        <td className="p-2">
                                            <input value={val(emp, "state") || ""} onChange={e => setVal(emp, "state", e.target.value.toUpperCase())}
                                                className="w-14 rounded-lg border border-slate-200 px-2 py-1 text-xs" placeholder="MH" />
                                        </td>
                                        <td className="p-2">
                                            <select value={val(emp, "ptState") || ""} onChange={e => setVal(emp, "ptState", e.target.value)}
                                                className={`rounded-lg border px-1 py-1 text-xs ${val(emp, "ptState") ? "border-indigo-300 bg-indigo-50" : "border-slate-200"}`}>
                                                {EMP_PT_STATES.map(([c, n]) => <option key={c || "same"} value={c}>{n}</option>)}
                                            </select>
                                        </td>
                                        <td className="p-2">
                                            <input value={val(emp, "uan") || ""} onChange={e => setVal(emp, "uan", e.target.value)}
                                                className="w-32 rounded-lg border border-slate-200 px-2 py-1 text-xs" placeholder="N/A" maxLength={12} />
                                        </td>
                                        <td className="p-2">
                                            <input value={val(emp, "esicNumber") || ""} onChange={e => setVal(emp, "esicNumber", e.target.value)}
                                                className="w-28 rounded-lg border border-slate-200 px-2 py-1 text-xs" placeholder="N/A" maxLength={10} />
                                        </td>
                                        <td className="p-2">
                                            <select value={val(emp, "pfRule")} onChange={e => setVal(emp, "pfRule", e.target.value)}
                                                className="rounded-lg border border-slate-200 px-1 py-1 text-xs">
                                                {PF_RULES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
                                            </select>
                                        </td>
                                        <td className="p-2 text-center">
                                            <input type="checkbox" checked={val(emp, "esicApplicable") !== false}
                                                onChange={e => setVal(emp, "esicApplicable", e.target.checked)} />
                                        </td>
                                        <td className="p-2 text-right font-mono">{inr(emp.fixed?.gross)}</td>
                                        <td className="p-2 text-right font-mono">{inr(emp.fixed?.totalBasic)}</td>
                                        <td className="p-2">
                                            {edits[emp._id] && (
                                                <button onClick={() => saveEmployee(emp)}
                                                    className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-bold text-white">Save</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}
        </div>
    );
}

/* ====================================================================== */
/* 3. RUN PAYROLL (one click for all entities)                            */
/* ====================================================================== */
function RunTab({ group, onRun, goReports }) {
    const latest = group.runs?.[0];
    const [month, setMonth] = useState(latest?.month || now.getMonth() + 1);
    const [year, setYear] = useState(latest?.year || now.getFullYear());
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState(null);

    const existing = group.runs?.find(r => r.month === month && r.year === year);

    const run = async () => {
        if (existing && !confirm(`Payroll for ${MONTHS[month - 1]} ${year} already exists. Re-calculate it?`)) return;
        try {
            setBusy(true);
            const d = await api("/api/group-payroll/run", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ groupId: group._id, month, year }),
            });
            setResult(d.run);
            toast.success(`Payroll done for ${d.run.totals.employees} employees`);
            onRun();
        } catch (e) { toast.error(e.message); } finally { setBusy(false); }
    };

    const setLock = async (r, status) => {
        try {
            await api(`/api/group-payroll/run/${r._id}`, {
                method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
            });
            toast.success(status === "Locked" ? "Run locked" : "Run unlocked");
            onRun();
        } catch (e) { toast.error(e.message); }
    };

    const removeRun = async (r) => {
        if (!confirm(`Delete payroll run ${MONTHS[r.month - 1]} ${r.year}?`)) return;
        try {
            await api(`/api/group-payroll/run/${r._id}`, { method: "DELETE" });
            toast.success("Run deleted");
            if (result?._id === r._id) setResult(null);
            onRun();
        } catch (e) { toast.error(e.message); }
    };

    const shown = result || existing;
    const t = shown?.totals;

    return (
        <div className="space-y-6">
            <Card title="Run Payroll – all entities in one click"
                subtitle="Uses each employee's fixed salary + the month's paid days, TDS, advance and incentive from the imported sheet.">
                <div className="flex flex-wrap items-center gap-3">
                    <MonthYear month={month} year={year} onMonth={setMonth} onYear={setYear} />
                    <button onClick={run} disabled={busy || existing?.status === "Locked"}
                        className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50">
                        {busy ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                        {existing ? "Re-run Payroll" : "Run Payroll"} ({group.employeeCount} employees)
                    </button>
                    {existing?.status === "Locked" && <span className="text-sm font-bold text-slate-500">🔒 Locked – unlock below to re-run</span>}
                </div>
            </Card>

            {t && (
                <Card title={`Result – ${MONTHS[shown.month - 1]} ${shown.year}`}
                    subtitle={`${t.matchesSheet} of ${t.employees} employees match the client's sheet (±₹1)`}
                    right={<button onClick={goReports} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700"><BarChart3 size={16} /> Open Reports</button>}>
                    <div className="overflow-x-auto rounded-2xl border border-slate-100">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                                    {["Entity", "Emp", "Gross", "PF", "ESIC", "PT", "TDS", "Advance", "Net Pay", "Matches Sheet"].map(h => <th key={h} className="p-3">{h}</th>)}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {[...(t.byEntity || []), { name: "TOTAL", ...t, total: true }].map(e => (
                                    <tr key={e.name} className={e.total ? "bg-slate-100 font-black" : ""}>
                                        <td className="p-3 font-bold">{e.name}</td>
                                        <td className="p-3">{e.employees}</td>
                                        <td className="p-3 font-mono">{inr(e.gross + (e.incentive || 0))}</td>
                                        <td className="p-3 font-mono">{inr(e.pf)}</td>
                                        <td className="p-3 font-mono">{inr(e.esic)}</td>
                                        <td className="p-3 font-mono">{inr(e.pt)}</td>
                                        <td className="p-3 font-mono">{inr(e.tds)}</td>
                                        <td className="p-3 font-mono">{inr(e.advance)}</td>
                                        <td className="p-3 font-mono text-emerald-700">{inr(e.net)}</td>
                                        <td className="p-3">{e.matchesSheet} / {e.employees}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {group.runs?.length > 0 && (
                <Card title="Payroll Runs">
                    <div className="divide-y divide-slate-100">
                        {group.runs.map(r => (
                            <div key={r._id} className="flex flex-wrap items-center gap-3 py-3">
                                <span className="font-bold text-slate-800">{MONTHS[r.month - 1]} {r.year}</span>
                                <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${r.status === "Locked" ? "bg-slate-800 text-white" : "bg-emerald-100 text-emerald-700"}`}>{r.status}</span>
                                <span className="text-sm text-slate-500">{r.totals?.employees} employees · Net {inr(r.totals?.net)}</span>
                                <div className="ml-auto flex gap-2">
                                    {r.status === "Locked"
                                        ? <button onClick={() => setLock(r, "Processed")} className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-bold"><Unlock size={14} /> Unlock</button>
                                        : <>
                                            <button onClick={() => setLock(r, "Locked")} className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1 text-xs font-bold text-white"><Lock size={14} /> Lock</button>
                                            <button onClick={() => removeRun(r)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600"><Trash2 size={14} /></button>
                                        </>}
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            )}
        </div>
    );
}

/* ====================================================================== */
/* 4. REPORTS                                                             */
/* ====================================================================== */
function ReportsTab({ group }) {
    const [runId, setRunId] = useState(group.runs?.[0]?._id || "");
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!runId) { setData(null); return; }
        setLoading(true);
        api(`/api/group-payroll/run/${runId}`)
            .then(setData)
            .catch(e => toast.error(e.message))
            .finally(() => setLoading(false));
    }, [runId]);

    if (!group.runs?.length) {
        return <Card title="Reports"><p className="text-slate-500">Run payroll first (step 3).</p></Card>;
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-slate-600">Payroll month:</span>
                <select value={runId} onChange={e => setRunId(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
                    {group.runs.map(r => <option key={r._id} value={r._id}>{MONTHS[r.month - 1]} {r.year}</option>)}
                </select>
                {loading && <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />}
            </div>
            {data && <GroupReports run={data.run} group={data.group} payslips={data.payslips} />}
        </div>
    );
}
