
"use client";

import React, { useState, useEffect } from "react";
import {
    Shield,
    Save,
    Building,
    Settings,
    Info,
    CheckCircle2,
    AlertCircle,
    Building2,
    MapPin,
    Calendar,
    Clock,
    TrendingUp,
    CreditCard
} from "lucide-react";
import { toast } from "react-hot-toast";
import StatutorySettings from "@/components/payroll/settings/StatutorySettings";

import VariablePaySettings from "@/components/payroll/settings/VariablePaySettings";
import OfficeLocationSettings from "@/components/payroll/settings/OfficeLocationSettings";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const inputCls = "w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50";

const CARD_COLORS = {
    indigo: "bg-indigo-50 text-indigo-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
};

function RuleCard({ icon: Icon, color, title, subtitle, children }) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                <div className={`p-2 rounded-lg ${CARD_COLORS[color] || CARD_COLORS.indigo}`}>
                    <Icon className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="font-bold text-slate-900">{title}</h3>
                    {subtitle && <p className="text-xs text-slate-500 font-medium">{subtitle}</p>}
                </div>
            </div>
            <div className="p-6">{children}</div>
        </div>
    );
}

function FieldLabel({ text, hint }) {
    return (
        <label className="flex items-center gap-2 mb-2">
            <span className="text-sm font-bold text-slate-700">{text}</span>
            {hint && (
                <span className="group relative">
                    <Info className="w-3.5 h-3.5 text-slate-400" />
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-2 bg-slate-900 text-white text-[10px] rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        {hint}
                    </span>
                </span>
            )}
        </label>
    );
}

function NumberField({ label, hint, value, onChange, step = "1", disabled = false }) {
    return (
        <div>
            <FieldLabel text={label} hint={hint} />
            <input
                type="number"
                step={step}
                min="0"
                disabled={disabled}
                value={value ?? ""}
                onChange={(e) => onChange(e.target.value === "" ? "" : parseFloat(e.target.value))}
                className={inputCls}
            />
        </div>
    );
}

function Toggle({ checked, onChange, label, hint }) {
    return (
        <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer">
            <input
                type="checkbox"
                checked={!!checked}
                onChange={(e) => onChange(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600"
            />
            <span className="flex flex-col">
                <span className="text-sm font-bold text-slate-800">{label}</span>
                {hint && <span className="text-[11px] text-slate-500">{hint}</span>}
            </span>
        </label>
    );
}

function Example({ children }) {
    return (
        <div className="mt-5 rounded-xl bg-indigo-50/60 border border-indigo-100 px-4 py-3 text-xs text-indigo-800">
            {children}
        </div>
    );
}

export default function ComplianceSettingsPage() {
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [orgs, setOrgs] = useState([]);
    const [selectedOrg, setSelectedOrg] = useState("");
    const [activeTab, setActiveTab] = useState("general");

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const orgsRes = await fetch("/api/crm/organizations");
            const orgsResponse = await orgsRes.json();
            const orgsData = orgsResponse.organizations || [];
            setOrgs(orgsData);

            if (orgsData.length > 0) {
                setSelectedOrg(orgsData[0]._id);
                fetchConfig(orgsData[0]._id);
            }
        } catch (error) {
            toast.error("Failed to load organizations");
        }
    };

    const fetchConfig = async (orgId) => {
        try {
            setLoading(true);
            const res = await fetch(`/api/payroll/settings?orgId=${orgId}`);
            if (!res.ok) throw new Error("Failed to load config");
            const data = await res.json();
            setConfig(data);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleOrgChange = (e) => {
        const orgId = e.target.value;
        setSelectedOrg(orgId);
        fetchConfig(orgId);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            const res = await fetch("/api/payroll/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...config, company: selectedOrg })
            });
            if (!res.ok) throw new Error("Update failed");
            toast.success("Payroll rules saved. Re-run payroll for a month to apply them.");
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    const tabs = [
        { id: "general", label: "General & Statutory", icon: Shield },
        { id: "statutory-rules", label: "State Rules (PT/LWF)", icon: MapPin },
        { id: "variable-pay", label: "Variable Pay", icon: TrendingUp },
        { id: "locations", label: "Office Locations", icon: Building2 },
    ];

    if (loading && !config) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Payroll Settings</h1>
                        <p className="text-slate-500 mt-1">Configure compliance, statutory rules, and variable pay components</p>
                    </div>

                    {/* Organization Selector */}
                    <div className="flex items-center gap-3 bg-white p-2 rounded-lg shadow-sm border border-slate-200">
                        <Building2 size={18} className="text-slate-400 ml-2" />
                        <select
                            value={selectedOrg}
                            onChange={handleOrgChange}
                            className="bg-transparent border-none text-sm font-medium focus:ring-0 text-slate-700 w-48"
                        >
                            {orgs.map(org => (
                                <option key={org._id} value={org._id}>{org.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    {/* Sidebar Navigation */}
                    <div className="col-span-12 md:col-span-3">
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden sticky top-6">
                            <div className="p-2 space-y-1">
                                {tabs.map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab.id
                                            ? 'bg-blue-50 text-blue-700 shadow-sm'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                            }`}
                                    >
                                        <tab.icon size={18} className={activeTab === tab.id ? 'text-blue-600' : 'text-slate-400'} />
                                        <span>{tab.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="col-span-12 md:col-span-9 space-y-6">
                        {activeTab === 'general' && (
                            <form onSubmit={handleSave} className="space-y-6">
                                {/* ===== PF RULES ===== */}
                                <RuleCard icon={CreditCard} color="indigo" title="Provident Fund (PF) Rules"
                                    subtitle="Applies to employees with 'Is PF Applicable = Yes'">
                                    <Toggle
                                        checked={config?.pfEnabled !== false}
                                        onChange={(v) => setConfig({ ...config, pfEnabled: v })}
                                        label="Enable PF deduction"
                                        hint="Switch off to stop PF for this company"
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                                        <div>
                                            <FieldLabel text="PF Calculation Rule" />
                                            <select
                                                value={config?.pfCalcMode || 'capped'}
                                                onChange={(e) => setConfig({ ...config, pfCalcMode: e.target.value })}
                                                className={inputCls}
                                            >
                                                <option value="capped">Capped – PF on PF wages up to the ceiling</option>
                                                <option value="actual">Actual – PF on full Basic + DA (no ceiling)</option>
                                            </select>
                                        </div>
                                        <NumberField
                                            label="PF Wage Ceiling (₹)"
                                            hint="Statutory: 15,000. Set 25,000 if your company uses the higher ceiling."
                                            value={config?.pfWageLimit}
                                            disabled={config?.pfCalcMode === 'actual'}
                                            onChange={(v) => setConfig({ ...config, pfWageLimit: v })}
                                        />
                                        <NumberField label="Employee PF Rate (%)" value={config?.pfEmployeeRate ?? 12} step="0.01"
                                            onChange={(v) => setConfig({ ...config, pfEmployeeRate: v })} />
                                        <NumberField label="Employer PF Rate (%)" value={config?.pfEmployerRate ?? 12} step="0.01"
                                            onChange={(v) => setConfig({ ...config, pfEmployerRate: v })} />
                                        <NumberField label="EPS & EDLI Wage Ceiling (₹)" hint="Current rule: 25,000 (EPS 8.33% and EDLI 0.5% on PF wages up to this)"
                                            value={config?.epsWageLimit ?? 25000}
                                            onChange={(v) => setConfig({ ...config, epsWageLimit: v })} />
                                        <NumberField label="EPS (Pension) Rate (%)" value={config?.epsRate ?? 8.33} step="0.01"
                                            onChange={(v) => setConfig({ ...config, epsRate: v })} />
                                        <NumberField label="EDLI Rate (%)" value={config?.edliRate ?? 0.5} step="0.01"
                                            onChange={(v) => setConfig({ ...config, edliRate: v })} />
                                        <NumberField label="PF Admin Charges (%)" value={config?.pfAdminRate ?? 0.5} step="0.01"
                                            onChange={(v) => setConfig({ ...config, pfAdminRate: v })} />
                                    </div>
                                    <Example>
                                        {config?.pfCalcMode === 'actual'
                                            ? <>Example: Basic ₹30,000 → PF = ₹30,000 × {config?.pfEmployeeRate ?? 12}% = <b>₹{Math.round(30000 * (config?.pfEmployeeRate ?? 12) / 100).toLocaleString()}</b></>
                                            : <>Example: Basic ₹30,000 → PF wages ₹{Math.min(30000, config?.pfWageLimit || 15000).toLocaleString()} → PF = <b>₹{Math.round(Math.min(30000, config?.pfWageLimit || 15000) * (config?.pfEmployeeRate ?? 12) / 100).toLocaleString()}</b> (maximum PF per employee)</>}
                                    </Example>
                                </RuleCard>

                                {/* ===== ESIC RULES ===== */}
                                <RuleCard icon={Shield} color="blue" title="ESIC Rules"
                                    subtitle="Applies to employees with 'Is ESIC Applicable = Yes'">
                                    <Toggle
                                        checked={config?.esicEnabled !== false}
                                        onChange={(v) => setConfig({ ...config, esicEnabled: v })}
                                        label="Enable ESIC deduction"
                                        hint="Switch off to stop ESIC for this company"
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
                                        <NumberField label="ESIC Gross Limit (₹)" hint="ESIC is deducted only if gross ≤ this amount"
                                            value={config?.esicWageLimit ?? 21000}
                                            onChange={(v) => setConfig({ ...config, esicWageLimit: v })} />
                                        <NumberField label="Employee Share (%)" value={config?.esicEmployeeRate ?? 0.75} step="0.01"
                                            onChange={(v) => setConfig({ ...config, esicEmployeeRate: v })} />
                                        <NumberField label="Employer Share (%)" value={config?.esicEmployerRate ?? 3.25} step="0.01"
                                            onChange={(v) => setConfig({ ...config, esicEmployerRate: v })} />
                                    </div>
                                    <div className="mt-5">
                                        <Toggle
                                            checked={config?.esicIncludeOvertime !== false}
                                            onChange={(v) => setConfig({ ...config, esicIncludeOvertime: v })}
                                            label="Include overtime in ESIC gross"
                                            hint="ESIC gross = Basic + Allowances + Overtime"
                                        />
                                    </div>
                                    <Example>
                                        Example: Gross ₹15,000 → Employee ₹{Math.ceil(15000 * (config?.esicEmployeeRate ?? 0.75) / 100).toLocaleString()} + Employer ₹{Math.ceil(15000 * (config?.esicEmployerRate ?? 3.25) / 100).toLocaleString()}.
                                        Gross above ₹{(config?.esicWageLimit ?? 21000).toLocaleString()} → no ESIC.
                                    </Example>
                                </RuleCard>

                                {/* ===== MLWF RULES ===== */}
                                <RuleCard icon={Building} color="amber" title="Labour Welfare Fund (MLWF)"
                                    subtitle="Off by default – nothing is deducted unless you switch it on">
                                    <Toggle
                                        checked={config?.lwfEnabled === true}
                                        onChange={(v) => setConfig({ ...config, lwfEnabled: v })}
                                        label="Enable MLWF deduction"
                                        hint="Deducted from all employees of this company in the selected months"
                                    />
                                    {config?.lwfEnabled === true && (
                                        <>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                                                <NumberField label="Employee Contribution (₹)" value={config?.lwfEmployee ?? 25}
                                                    onChange={(v) => setConfig({ ...config, lwfEmployee: v })} />
                                                <NumberField label="Employer Contribution (₹)" value={config?.lwfEmployer ?? 75}
                                                    onChange={(v) => setConfig({ ...config, lwfEmployer: v })} />
                                            </div>
                                            <div className="mt-5">
                                                <FieldLabel text="Deduct in these months" />
                                                <div className="flex flex-wrap gap-2">
                                                    {MONTH_NAMES.map((m, i) => {
                                                        const months = config?.lwfMonths?.length ? config.lwfMonths : [6, 12];
                                                        const on = months.includes(i + 1);
                                                        return (
                                                            <button
                                                                type="button"
                                                                key={m}
                                                                onClick={() => setConfig({
                                                                    ...config,
                                                                    lwfMonths: on ? months.filter(x => x !== i + 1) : [...months, i + 1].sort((a, b) => a - b)
                                                                })}
                                                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${on ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-600 border-slate-200'}`}
                                                            >
                                                                {m}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                                <p className="text-[11px] text-slate-400 mt-2">Maharashtra: June and December.</p>
                                            </div>
                                        </>
                                    )}
                                </RuleCard>

                                {/* Regional Settings */}
                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                    <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                                        <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                                            <MapPin className="w-5 h-5" />
                                        </div>
                                        <h3 className="font-bold text-slate-900">Regional Compliance (Professional Tax)</h3>
                                    </div>

                                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-2">Primary Work State</label>
                                            <select
                                                value={config?.professionalTaxState}
                                                onChange={(e) => setConfig({ ...config, professionalTaxState: e.target.value })}
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none shadow-inner"
                                            >
                                                <option value="Maharashtra">Maharashtra (Default)</option>
                                                <option value="Karnataka">Karnataka</option>
                                                <option value="Tamil Nadu">Tamil Nadu</option>
                                                <option value="West Bengal">West Bengal</option>
                                                <option value="Telangana">Telangana</option>
                                            </select>
                                            <p className="text-[10px] text-slate-400 mt-2 px-1">Professional Tax (PT) calculations follow the slabs of the selected state.</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Organization Policies */}
                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                    <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                                            <Building className="w-5 h-5" />
                                        </div>
                                        <h3 className="font-bold text-slate-900">Standard Payout Policies</h3>
                                    </div>

                                    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-2">Working Days / Month</label>
                                            <input
                                                type="number"
                                                value={config?.workingDaysPerMonth}
                                                onChange={(e) => setConfig({ ...config, workingDaysPerMonth: parseInt(e.target.value) })}
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-2">Overtime Rate</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    step="0.1"
                                                    value={config?.overtimeRate}
                                                    onChange={(e) => setConfig({ ...config, overtimeRate: parseFloat(e.target.value) })}
                                                    className="w-full pr-12 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none"
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">MULTIPLIER</span>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-2">Payment Day</label>
                                            <select
                                                value={config?.paymentDay}
                                                onChange={(e) => setConfig({ ...config, paymentDay: parseInt(e.target.value) })}
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none shadow-inner"
                                            >
                                                {[...Array(10)].map((_, i) => (
                                                    <option key={i + 1} value={i + 1}>{i + 1}th of Month</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => fetchConfig(selectedOrg)}
                                        className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
                                    >
                                        Discard Changes
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="px-10 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-2 group disabled:opacity-50"
                                    >
                                        {saving ? (
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <Save className="w-4 h-4 transition-transform group-hover:scale-110" />
                                        )}
                                        Save Configuration
                                    </button>
                                </div>
                            </form>
                        )}

                        {activeTab === 'statutory-rules' && (
                            <StatutorySettings />
                        )}

                        {activeTab === 'variable-pay' && (
                            <VariablePaySettings />
                        )}



                        {activeTab === 'locations' && (
                            <OfficeLocationSettings organizationId={selectedOrg} />
                        )}

                        {/* Help Banner just for general tab, or consistent? Let's keep it visible always or just general. Keeping it consistent for now or removing if cluttered. */}
                        <div className="mt-8 bg-indigo-50 border border-indigo-100 rounded-2xl p-6 flex gap-4">
                            <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center shrink-0">
                                <AlertCircle className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div>
                                <h4 className="font-bold text-indigo-900">Configuring Payroll Rules</h4>
                                <p className="text-sm text-indigo-700 leading-relaxed mt-1">
                                    Ensure that these settings align with your organization's legal registration and employment contracts.
                                    Variable Pay components should be assigned to specific employees in their profiles after creation.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
