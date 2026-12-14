"use client";

import React, { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText, Search, CheckCircle2, AlertTriangle } from "lucide-react";
import { MONTHS, NA, inr, downloadXlsx, downloadText, pfEcrText, downloadPayslipsPdf } from "./exporters";

const REPORTS = [
    { id: "jv", label: "JV Reconciliation" },
    { id: "pf", label: "PF ECR" },
    { id: "esic", label: "ESIC ECR" },
    { id: "pt", label: "PT Return" },
    { id: "payslips", label: "Payslips" },
];

const sum = (rows, fn) => rows.reduce((s, r) => s + (Number(fn(r)) || 0), 0);
const r0 = (v) => Math.round(Number(v) || 0);

function Btn({ onClick, icon: Icon, children, primary }) {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${primary
                ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"}`}
        >
            <Icon size={16} /> {children}
        </button>
    );
}

function Cards({ items }) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {items.map(([label, value]) => (
                <div key={label} className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                    <p className="text-xs font-semibold text-slate-500">{label}</p>
                    <p className="mt-1 text-lg font-black text-slate-900">{value}</p>
                </div>
            ))}
        </div>
    );
}

function Table({ columns, rows, footer, empty = "No data for this selection." }) {
    return (
        <div className="overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full text-sm">
                <thead>
                    <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                        {columns.map(c => (
                            <th key={c.key} className={`whitespace-nowrap p-3 font-bold ${c.right ? "text-right" : "text-left"}`}>{c.label}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {rows.length === 0 && (
                        <tr><td colSpan={columns.length} className="p-10 text-center font-semibold text-slate-400">{empty}</td></tr>
                    )}
                    {rows.map((r, i) => (
                        <tr key={i} className="hover:bg-indigo-50/30">
                            {columns.map(c => (
                                <td key={c.key} className={`whitespace-nowrap p-3 ${c.right ? "text-right font-mono" : ""} ${c.cls ? c.cls(r) : "text-slate-700"}`}>
                                    {c.render ? c.render(r) : r[c.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
                {footer && rows.length > 0 && (
                    <tfoot>
                        <tr className="bg-slate-100 font-black text-slate-900">
                            {columns.map((c, i) => (
                                <td key={c.key} className={`whitespace-nowrap p-3 ${c.right ? "text-right font-mono" : ""}`}>
                                    {i === 0 ? "TOTAL" : footer[c.key] ?? ""}
                                </td>
                            ))}
                        </tr>
                    </tfoot>
                )}
            </table>
        </div>
    );
}

export default function GroupReports({ run, group, payslips }) {
    const [report, setReport] = useState("jv");
    const [entityFilter, setEntityFilter] = useState("ALL");
    const [jvView, setJvView] = useState("summary");
    const [ptStateFilter, setPtStateFilter] = useState("ALL");
    const [search, setSearch] = useState("");

    const period = `${MONTHS[run.month - 1]} ${run.year}`;
    const fileTag = `${run.month}_${run.year}${entityFilter === "ALL" ? "_ALL" : "_" + (group.entities.find(e => e._id === entityFilter)?.name || "").replace(/\s+/g, "_")}`;

    const rows = useMemo(
        () => payslips.filter(p => entityFilter === "ALL" || p.entityId === entityFilter),
        [payslips, entityFilter]
    );

    // ---------- JV reconciliation ----------
    const entitySummary = useMemo(() => group.entities.map(e => {
        const ps = payslips.filter(p => p.entityId === e._id);
        return {
            entity: e.name,
            employees: ps.length,
            gross: sum(ps, p => p.calc.earnedGross),
            incentive: sum(ps, p => p.calc.incentive),
            pf: sum(ps, p => p.calc.pf),
            pfEmployer: sum(ps, p => p.calc.pfEmployer),
            esic: sum(ps, p => p.calc.esic),
            esicEmployer: sum(ps, p => p.calc.esicEmployer),
            pt: sum(ps, p => p.calc.pt),
            tds: sum(ps, p => p.calc.tds),
            advance: sum(ps, p => p.calc.advance),
            totalDeductions: sum(ps, p => p.calc.totalDeductions),
            net: sum(ps, p => p.calc.net),
            matches: `${ps.filter(p => p.difference !== null && Math.abs(p.difference) <= 1).length} / ${ps.filter(p => p.difference !== null).length}`,
            _id: e._id,
        };
    }).filter(e => entityFilter === "ALL" || e._id === entityFilter), [group, payslips, entityFilter]);

    const jvPostings = useMemo(() => {
        const g = sum(rows, p => p.calc.earnedGross), inc = sum(rows, p => p.calc.incentive);
        const pf = sum(rows, p => p.calc.pf), pfEr = sum(rows, p => p.calc.pfEmployer);
        const es = sum(rows, p => p.calc.esic), esEr = sum(rows, p => p.calc.esicEmployer);
        const pt = sum(rows, p => p.calc.pt), tds = sum(rows, p => p.calc.tds), adv = sum(rows, p => p.calc.advance);
        const net = sum(rows, p => p.calc.net);
        const debit = g + inc + pfEr + esEr;
        const credit = pf + pfEr + es + esEr + pt + tds + adv + net;
        const lines = [
            { account: "Salaries & Wages (Expense)", debit: g, credit: 0 },
            { account: "Incentive / Arrears (Expense)", debit: inc, credit: 0 },
            { account: "Employer PF Contribution (Expense)", debit: pfEr, credit: 0 },
            { account: "Employer ESIC Contribution (Expense)", debit: esEr, credit: 0 },
            { account: "PF Payable (Employee + Employer)", debit: 0, credit: pf + pfEr },
            { account: "ESIC Payable (Employee + Employer)", debit: 0, credit: es + esEr },
            { account: "Professional Tax Payable", debit: 0, credit: pt },
            { account: "TDS Payable", debit: 0, credit: tds },
            { account: "Advance / Loan Recovery", debit: 0, credit: adv },
            { account: "Net Salary Payable", debit: 0, credit: net },
        ];
        const diff = debit - credit;
        if (diff !== 0) lines.push({ account: "Rounding Off", debit: diff < 0 ? -diff : 0, credit: diff > 0 ? diff : 0 });
        return lines.filter(l => l.debit || l.credit);
    }, [rows]);

    // ---------- PF ECR ----------
    const pfRows = useMemo(() => rows.filter(p => p.calc.pf > 0).map(p => ({
        empCode: p.empCode, entity: p.entityName, uan: p.uan || "", name: p.name,
        gross: r0(p.calc.earnedGross), epfWages: p.calc.pfWages, epsWages: p.calc.epsWages, edliWages: p.calc.epsWages,
        eeShare: p.calc.pf, epsShare: p.calc.eps, erShare: p.calc.epfEmployerDiff, ncpDays: Math.round(p.calc.unpaidDays || 0),
    })), [rows]);

    // ---------- ESIC ECR ----------
    const esicRows = useMemo(() => rows.filter(p => p.calc.esic > 0).map(p => ({
        empCode: p.empCode, entity: p.entityName, ipNumber: p.esicNumber || "", name: p.name,
        days: p.calc.paidDays, wages: p.calc.esicWages, ee: p.calc.esic, er: p.calc.esicEmployer,
        total: p.calc.esic + p.calc.esicEmployer, reason: p.calc.paidDays === 0 ? "1" : "0", lwd: "",
    })), [rows]);

    // ---------- PT ----------
    const ptStates = useMemo(() => [...new Set(rows.map(p => p.calc.ptState).filter(Boolean))], [rows]);
    const ptRows = useMemo(() => rows
        .filter(p => ptStateFilter === "ALL" || p.calc.ptState === ptStateFilter)
        .map(p => ({
            empCode: p.empCode, entity: p.entityName, name: p.name, gender: p.gender || "-", state: p.calc.ptState,
            gross: r0(p.calc.earnedGross), slab: p.calc.ptSlab, pt: p.calc.pt,
        })), [rows, ptStateFilter]);
    const ptSummary = useMemo(() => {
        const map = {};
        ptRows.forEach(r => {
            const k = `${r.state}|${r.slab}|${r.pt}`;
            map[k] = map[k] || { state: r.state, slab: r.slab, rate: r.pt, employees: 0, amount: 0 };
            map[k].employees++;
            map[k].amount += r.pt;
        });
        return Object.values(map).sort((a, b) => a.state.localeCompare(b.state) || a.rate - b.rate);
    }, [ptRows]);

    // ---------- Payslips ----------
    const slipRows = useMemo(() => {
        const q = search.trim().toLowerCase();
        return rows.filter(p => !q || p.name.toLowerCase().includes(q) || p.empCode.toLowerCase().includes(q));
    }, [rows, search]);

    const money = (k) => ({ key: k, right: true, render: (r) => inr(r[k]) });

    return (
        <div className="space-y-5">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <span className="text-sm font-bold text-slate-600">Entity:</span>
                <select value={entityFilter} onChange={e => setEntityFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold">
                    <option value="ALL">All entities (overall)</option>
                    {group.entities.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
                </select>
                <span className="ml-auto text-sm font-semibold text-slate-500">
                    {period} · {rows.length} employees {run.status === "Locked" && "· 🔒 Locked"}
                </span>
            </div>

            {/* Report tabs */}
            <div className="flex flex-wrap gap-2">
                {REPORTS.map(r => (
                    <button key={r.id} onClick={() => setReport(r.id)}
                        className={`rounded-xl px-4 py-2 text-sm font-bold border ${report === r.id ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"}`}>
                        {r.label}
                    </button>
                ))}
            </div>

            {/* ===== JV RECONCILIATION ===== */}
            {report === "jv" && (
                <div className="space-y-4">
                    <Cards items={[
                        ["Employees", rows.length],
                        ["Gross Earned", inr(sum(rows, p => p.calc.earnedGross))],
                        ["PF (EE + ER)", inr(sum(rows, p => p.calc.pf + p.calc.pfEmployer))],
                        ["ESIC (EE + ER)", inr(sum(rows, p => p.calc.esic + p.calc.esicEmployer))],
                        ["PT", inr(sum(rows, p => p.calc.pt))],
                        ["Net Pay", inr(sum(rows, p => p.calc.net))],
                    ]} />
                    <div className="flex flex-wrap items-center gap-2">
                        {[["summary", "Entity Summary"], ["employees", "Employee Breakdown"], ["postings", "JV Postings"]].map(([id, label]) => (
                            <button key={id} onClick={() => setJvView(id)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-bold border ${jvView === id ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-600 border-slate-200"}`}>
                                {label}
                            </button>
                        ))}
                        <div className="ml-auto">
                            <Btn primary icon={FileSpreadsheet} onClick={() => downloadXlsx(`JV_Reconciliation_${fileTag}`, [
                                { name: "Entity Summary", rows: entitySummary.map(({ _id, ...e }) => e) },
                                {
                                    name: "Employee Breakdown", rows: rows.map(p => ({
                                        Entity: p.entityName, "Emp Code": p.empCode, Name: p.name, "Paid Days": p.calc.paidDays,
                                        "Fixed Gross": p.fixed?.gross, Basic: r0(p.calc.earned.basic), "PF Salary": r0(p.calc.earned.pfSalary),
                                        "Total Basic": r0(p.calc.earned.totalBasic), HRA: r0(p.calc.earned.hra), Conveyance: r0(p.calc.earned.conveyance),
                                        Skill: r0(p.calc.earned.skill), "Gross Earned": p.calc.earnedGross, Incentive: p.calc.incentive,
                                        PF: p.calc.pf, "PF Employer": p.calc.pfEmployer, ESIC: p.calc.esic, "ESIC Employer": p.calc.esicEmployer,
                                        PT: p.calc.pt, TDS: p.calc.tds, Advance: p.calc.advance, "Total Deductions": p.calc.totalDeductions,
                                        "Net Pay": p.calc.net, "Sheet Net": p.sheetNet ?? "", Difference: p.difference ?? "",
                                    })),
                                },
                                { name: "JV Postings", rows: jvPostings.map(l => ({ Account: l.account, Debit: l.debit, Credit: l.credit })) },
                            ])}>Export Excel</Btn>
                        </div>
                    </div>

                    {jvView === "summary" && (
                        <Table
                            columns={[
                                { key: "entity", label: "Entity", cls: () => "font-bold text-slate-900" },
                                { key: "employees", label: "Emp", right: true },
                                money("gross"), money("incentive"), money("pf"), money("pfEmployer"), money("esic"),
                                money("esicEmployer"), money("pt"), money("tds"), money("advance"), money("totalDeductions"),
                                { ...money("net"), cls: () => "font-bold text-emerald-700" },
                                { key: "matches", label: "Matches Sheet", right: true },
                            ].map(c => ({ ...c, label: c.label || { gross: "Gross", incentive: "Incentive", pf: "PF", pfEmployer: "PF Emp'r", esic: "ESIC", esicEmployer: "ESIC Emp'r", pt: "PT", tds: "TDS", advance: "Advance", totalDeductions: "Total Ded.", net: "Net Pay" }[c.key] }))}
                            rows={entitySummary}
                            footer={Object.fromEntries(["employees", "gross", "incentive", "pf", "pfEmployer", "esic", "esicEmployer", "pt", "tds", "advance", "totalDeductions", "net"]
                                .map(k => [k, k === "employees" ? sum(entitySummary, e => e[k]) : inr(sum(entitySummary, e => e[k]))]))}
                        />
                    )}

                    {jvView === "employees" && (
                        <Table
                            columns={[
                                { key: "entityName", label: "Entity" },
                                { key: "empCode", label: "Code", cls: () => "font-bold" },
                                { key: "name", label: "Name" },
                                { key: "paid", label: "Paid Days", right: true, render: p => p.calc.paidDays },
                                { key: "g", label: "Gross", right: true, render: p => inr(p.calc.earnedGross) },
                                { key: "i", label: "Incentive", right: true, render: p => inr(p.calc.incentive) },
                                { key: "pf", label: "PF", right: true, render: p => inr(p.calc.pf) },
                                { key: "es", label: "ESIC", right: true, render: p => inr(p.calc.esic) },
                                { key: "pt", label: "PT", right: true, render: p => inr(p.calc.pt) },
                                { key: "tds", label: "TDS", right: true, render: p => inr(p.calc.tds) },
                                { key: "adv", label: "Advance", right: true, render: p => inr(p.calc.advance) },
                                { key: "net", label: "Net Pay", right: true, render: p => inr(p.calc.net), cls: () => "font-bold text-emerald-700" },
                                { key: "sn", label: "Sheet Net", right: true, render: p => p.sheetNet === null ? "-" : inr(p.sheetNet) },
                                {
                                    key: "diff", label: "Check", render: p => p.difference === null ? <span className="text-slate-400">-</span>
                                        : Math.abs(p.difference) <= 1
                                            ? <span className="inline-flex items-center gap-1 font-bold text-emerald-600"><CheckCircle2 size={14} /> Match</span>
                                            : <span className="inline-flex items-center gap-1 font-bold text-amber-600"><AlertTriangle size={14} /> {inr(p.difference)}</span>,
                                },
                            ]}
                            rows={rows}
                        />
                    )}

                    {jvView === "postings" && (
                        <Table
                            columns={[
                                { key: "account", label: "Account", cls: () => "font-semibold text-slate-800" },
                                { key: "debit", label: "Debit", right: true, render: l => (l.debit ? inr(l.debit) : "") },
                                { key: "credit", label: "Credit", right: true, render: l => (l.credit ? inr(l.credit) : "") },
                            ]}
                            rows={jvPostings}
                            footer={{ debit: inr(sum(jvPostings, l => l.debit)), credit: inr(sum(jvPostings, l => l.credit)) }}
                        />
                    )}
                </div>
            )}

            {/* ===== PF ECR ===== */}
            {report === "pf" && (
                <div className="space-y-4">
                    <Cards items={[
                        ["PF Members", pfRows.length],
                        ["EPF Wages", inr(sum(pfRows, r => r.epfWages))],
                        ["A/c 1 – EE Share", inr(sum(pfRows, r => r.eeShare))],
                        ["A/c 1 – ER Share", inr(sum(pfRows, r => r.erShare))],
                        ["A/c 10 – Pension", inr(sum(pfRows, r => r.epsShare))],
                        ["A/c 2 Admin (0.5%)", inr(sum(pfRows, r => r.epfWages) * 0.005)],
                    ]} />
                    <div className="flex flex-wrap gap-2">
                        <Btn primary icon={FileSpreadsheet} onClick={() => downloadXlsx(`PF_ECR_${fileTag}`, [{
                            name: "PF ECR", rows: pfRows.map(r => ({
                                UAN: r.uan || NA, "Member Name": r.name, "Gross Wages": r.gross, "EPF Wages": r.epfWages,
                                "EPS Wages": r.epsWages, "EDLI Wages": r.edliWages, "EPF Contribution (EE)": r.eeShare,
                                "EPS Contribution": r.epsShare, "EPF-EPS Difference (ER)": r.erShare, "NCP Days": r.ncpDays,
                                "Refund of Advances": 0, Entity: r.entity, "Emp Code": r.empCode,
                            })),
                        }])}>Excel (.xlsx)</Btn>
                        <Btn icon={Download} onClick={() => downloadText(`PF_ECR_${fileTag}.txt`, pfEcrText(pfRows))}>EPFO .txt</Btn>
                    </div>
                    <Table
                        columns={[
                            { key: "uan", label: "UAN", render: r => r.uan || <span className="text-slate-400">{NA}</span> },
                            { key: "name", label: "Member Name", cls: () => "font-semibold text-slate-800" },
                            { key: "entity", label: "Entity" },
                            money("gross"), money("epfWages"), money("epsWages"), money("edliWages"),
                            money("eeShare"), money("epsShare"), money("erShare"),
                            { key: "ncpDays", label: "NCP Days", right: true },
                        ].map(c => ({ ...c, label: c.label || { gross: "Gross", epfWages: "EPF Wages", epsWages: "EPS Wages", edliWages: "EDLI Wages", eeShare: "EE 12%", epsShare: "EPS 8.33%", erShare: "ER Diff" }[c.key] }))}
                        rows={pfRows}
                        footer={Object.fromEntries(["gross", "epfWages", "epsWages", "edliWages", "eeShare", "epsShare", "erShare"].map(k => [k, inr(sum(pfRows, r => r[k]))]))}
                        empty="No PF deducted for this selection."
                    />
                </div>
            )}

            {/* ===== ESIC ECR ===== */}
            {report === "esic" && (
                <div className="space-y-4">
                    <Cards items={[
                        ["Employees Covered", esicRows.length],
                        ["ESIC Wages", inr(sum(esicRows, r => r.wages))],
                        ["Employee 0.75%", inr(sum(esicRows, r => r.ee))],
                        ["Employer 3.25%", inr(sum(esicRows, r => r.er))],
                        ["Total ESIC Payable", inr(sum(esicRows, r => r.total))],
                    ]} />
                    <div className="flex flex-wrap gap-2">
                        <Btn primary icon={FileSpreadsheet} onClick={() => downloadXlsx(`ESIC_ECR_${fileTag}`, [
                            {
                                name: "ESIC Upload", rows: esicRows.map(r => ({
                                    "IP Number": r.ipNumber || NA, "IP Name": r.name, "No of Days for which wages paid": r.days,
                                    "Total Monthly Wages": r.wages, "Reason Code for Zero workings days": r.reason, "Last Working Day": r.lwd,
                                })),
                            },
                            {
                                name: "ESIC Contribution", rows: esicRows.map(r => ({
                                    Entity: r.entity, "Emp Code": r.empCode, "ESIC Number": r.ipNumber || NA, Name: r.name, Days: r.days,
                                    "ESIC Wages": r.wages, "Employee 0.75%": r.ee, "Employer 3.25%": r.er, Total: r.total,
                                })),
                            },
                        ])}>Excel (.xlsx)</Btn>
                    </div>
                    <Table
                        columns={[
                            { key: "ipNumber", label: "ESIC Number", render: r => r.ipNumber || <span className="text-slate-400">{NA}</span> },
                            { key: "name", label: "IP Name", cls: () => "font-semibold text-slate-800" },
                            { key: "entity", label: "Entity" },
                            { key: "days", label: "Days", right: true },
                            money("wages"), money("ee"), money("er"), { ...money("total"), cls: () => "font-bold" },
                            { key: "reason", label: "Reason", right: true },
                        ].map(c => ({ ...c, label: c.label || { wages: "ESIC Wages", ee: "Employee 0.75%", er: "Employer 3.25%", total: "Total" }[c.key] }))}
                        rows={esicRows}
                        footer={Object.fromEntries(["wages", "ee", "er", "total"].map(k => [k, inr(sum(esicRows, r => r[k]))]))}
                        empty="No ESIC deducted for this selection."
                    />
                </div>
            )}

            {/* ===== PT RETURN ===== */}
            {report === "pt" && (
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-bold text-slate-600">PT State:</span>
                        <select value={ptStateFilter} onChange={e => setPtStateFilter(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold">
                            <option value="ALL">All states</option>
                            {ptStates.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <div className="ml-auto">
                            <Btn primary icon={FileSpreadsheet} onClick={() => downloadXlsx(`PT_Return_${fileTag}`, [
                                { name: "PT Summary", rows: ptSummary.map(s => ({ State: s.state, Slab: s.slab, "PT Rate": s.rate, "No. of Employees": s.employees, Amount: s.amount })) },
                                { name: "PT Employees", rows: ptRows.map(r => ({ Entity: r.entity, "Emp Code": r.empCode, Name: r.name, Gender: r.gender, State: r.state, "Gross Earned": r.gross, Slab: r.slab, PT: r.pt })) },
                            ])}>Excel (.xlsx)</Btn>
                        </div>
                    </div>
                    <h3 className="font-black text-slate-800">Slab-wise Summary</h3>
                    <Table
                        columns={[
                            { key: "state", label: "State", cls: () => "font-bold" },
                            { key: "slab", label: "Salary Slab" },
                            { key: "rate", label: "PT Rate", right: true, render: s => inr(s.rate) },
                            { key: "employees", label: "No. of Employees", right: true },
                            { key: "amount", label: "Amount", right: true, render: s => inr(s.amount), cls: () => "font-bold" },
                        ]}
                        rows={ptSummary}
                        footer={{ employees: sum(ptSummary, s => s.employees), amount: inr(sum(ptSummary, s => s.amount)) }}
                    />
                    <h3 className="font-black text-slate-800">Employee-wise</h3>
                    <Table
                        columns={[
                            { key: "empCode", label: "Code", cls: () => "font-bold" },
                            { key: "name", label: "Name" },
                            { key: "entity", label: "Entity" },
                            { key: "gender", label: "Gender" },
                            { key: "state", label: "State" },
                            money("gross"),
                            { key: "slab", label: "Slab" },
                            { ...money("pt"), cls: () => "font-bold text-rose-600" },
                        ].map(c => ({ ...c, label: c.label || { gross: "Gross Earned", pt: "PT" }[c.key] }))}
                        rows={ptRows}
                    />
                </div>
            )}

            {/* ===== PAYSLIPS ===== */}
            {report === "payslips" && (
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="relative w-72">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or code..."
                                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm" />
                        </div>
                        <div className="ml-auto">
                            <Btn primary icon={FileText} onClick={() => downloadPayslipsPdf(slipRows, group.name, run.month, run.year, `Payslips_${fileTag}`)}>
                                Download {slipRows.length} payslips (PDF)
                            </Btn>
                        </div>
                    </div>
                    <Table
                        columns={[
                            { key: "empCode", label: "Code", cls: () => "font-bold" },
                            { key: "name", label: "Name" },
                            { key: "entityName", label: "Entity" },
                            { key: "paid", label: "Paid Days", right: true, render: p => p.calc.paidDays },
                            { key: "g", label: "Gross", right: true, render: p => inr(p.calc.earnedGross + p.calc.incentive) },
                            { key: "d", label: "Deductions", right: true, render: p => inr(p.calc.totalDeductions) },
                            { key: "n", label: "Net Pay", right: true, render: p => inr(p.calc.net), cls: () => "font-bold text-emerald-700" },
                            {
                                key: "dl", label: "", render: p => (
                                    <button onClick={() => downloadPayslipsPdf([p], group.name, run.month, run.year, `Payslip_${p.empCode}_${run.month}_${run.year}`)}
                                        className="rounded-lg border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50">
                                        PDF
                                    </button>
                                ),
                            },
                        ]}
                        rows={slipRows}
                    />
                </div>
            )}
        </div>
    );
}
