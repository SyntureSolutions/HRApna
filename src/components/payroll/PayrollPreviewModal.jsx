"use client";

import React, { useState, useEffect } from "react";
import { X, Search, IndianRupee, Save, Info, AlertCircle, Upload, Download } from "lucide-react";
import { useRef } from "react";
import * as XLSX from "xlsx";
import { toast } from "react-hot-toast";

export default function PayrollPreviewModal({ isOpen, onClose, run, onProcess }) {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [inputs, setInputs] = useState({});
    const [processing, setProcessing] = useState(false);
const fileRef = useRef(null);

const handleDownloadTemplate = () => {
    const templateData = employees.map(emp => ({
        "Employee ID": emp.employeeId,
        "Name": `${emp.firstName} ${emp.lastName}`,
        "Edit Present Days": inputs[emp._id]?.presentDays !== undefined ? inputs[emp._id].presentDays : emp.presentDays,
        "One-off Bonus": inputs[emp._id]?.bonus ?? 0,
        "One-off Deduct": inputs[emp._id]?.deduction ?? 0,
        "Notes": inputs[emp._id]?.notes ?? ""
    }));
    
    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "AdHocInputs");
    XLSX.writeFile(workbook, "Payroll_AdHoc_Template.xlsx");
};

const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
        try {
            const bstr = evt.target.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const data = XLSX.utils.sheet_to_json(ws);
            
            const newInputs = { ...inputs };
            let matchCount = 0;
            data.forEach(row => {
                const empId = row["Employee ID"];
                const targetEmp = employees.find(e => e.employeeId === empId);
                if (targetEmp) {
                    newInputs[targetEmp._id] = {
                        presentDays: row["Edit Present Days"] !== undefined ? parseFloat(row["Edit Present Days"]) : targetEmp.presentDays,
                        bonus: row["One-off Bonus"] !== undefined ? parseFloat(row["One-off Bonus"]) : 0,
                        deduction: row["One-off Deduct"] !== undefined ? parseFloat(row["One-off Deduct"]) : 0,
                        notes: row["Notes"] || ""
                    };
                    matchCount++;
                }
            });
            
            setInputs(newInputs);
            toast.success("Successfully mapped " + matchCount + " employees!");
        } catch (error) {
            console.error(error);
            toast.error("Failed to parse file.");
        }
        if (fileRef.current) fileRef.current.value = "";
    };
    reader.readAsBinaryString(file);
};

    useEffect(() => {
        if (isOpen && run) {
            fetchRunEmployees();
        }
    }, [isOpen, run]);

    const fetchRunEmployees = async () => {
        try {
            setLoading(true);
            // Fetch preview data which calculates attendance and salary structure
            const res = await fetch(`/api/payroll/run/${run._id}/preview`);
            if (!res.ok) throw new Error("Failed to fetch employees");
            const data = await res.json();
            setEmployees(data.employees || []);
            
            // Initialize inputs
            const initialInputs = {};
            (data.employees || []).forEach(emp => {
                initialInputs[emp._id] = { bonus: 0, deduction: 0, presentDays: emp.presentDays, notes: "" };
            });
            setInputs(initialInputs);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load employees for preview");
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (empId, field, value) => {
        setInputs(prev => ({
            ...prev,
            [empId]: {
                ...prev[empId],
                [field]: (field === 'notes' || field === 'presentDays') ? value : (parseFloat(value) || 0)
            }
        }));
    };

    const handleProcess = async () => {
        try {
            setProcessing(true);
            
            // Format inputs to send to the backend
            const adHocInputs = Object.entries(inputs)
                .filter(([empId, data]) => {
                    const originalEmp = employees.find(e => e._id === empId);
                    const originalPresent = originalEmp ? originalEmp.presentDays : data.presentDays;
                    const isPresentChanged = data.presentDays !== "" && parseFloat(data.presentDays) !== originalPresent;
                    return data.bonus > 0 || data.deduction > 0 || isPresentChanged;
                })
                .map(([empId, data]) => {
                    const originalEmp = employees.find(e => e._id === empId);
                    const maxDays = originalEmp ? originalEmp.presentDays + originalEmp.lopDays : 30;
                    const finalLopDays = data.presentDays !== "" ? (maxDays - parseFloat(data.presentDays)) : (originalEmp ? originalEmp.lopDays : 0);
                    
                    return {
                        employeeId: empId,
                        bonusAmount: data.bonus,
                        deductionAmount: data.deduction,
                        lopDays: finalLopDays,
                        notes: data.notes
                    };
                });

            await onProcess(run._id, adHocInputs);
            onClose();
        } catch (error) {
            console.error(error);
            toast.error("Failed to process payroll");
        } finally {
            setProcessing(false);
        }
    };

    if (!isOpen) return null;

    const filteredEmployees = employees.filter(emp => 
        emp.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employeeId?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Preview & Ad-hoc Inputs</h2>
                        <p className="text-sm text-slate-500 mt-1">Add one-off bonuses or deductions before finalizing.</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search employee..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    </div>
                    <div className="text-sm text-slate-500">
                        Total Employees: <strong>{employees.length}</strong>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
                    {loading ? (
                        <div className="flex items-center justify-center h-40">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredEmployees.map(emp => {
                                const maxDays = emp.presentDays + emp.lopDays; // Total working days in month
                                const currentPresent = inputs[emp._id]?.presentDays !== undefined && inputs[emp._id]?.presentDays !== "" ? parseFloat(inputs[emp._id]?.presentDays) : emp.presentDays;
                                const currentLop = maxDays - currentPresent;

                                return (
                                <div key={emp._id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-4 hover:border-indigo-300 transition-colors">
                                    {/* Top Row: Info & Standard Salary Breakdown */}
                                    <div className="flex flex-wrap lg:flex-nowrap items-start gap-4 pb-4 border-b border-slate-100">
                                        <div className="w-full lg:w-48 shrink-0">
                                            <div className="font-bold text-slate-900 text-base">{emp.firstName} {emp.lastName}</div>
                                            <div className="text-xs font-medium text-slate-500 mt-0.5">{emp.employeeId} • {emp.department}</div>
                                            {emp.notJoinedDays > 0 && (
                                                <div className="mt-1 inline-block rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                                                    Joined on day {emp.notJoinedDays + 1} – paid {maxDays} days
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-10 gap-3">
                                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Absent Days</div>
                                                <div className="text-sm font-black text-orange-600">{currentLop}</div>
                                            </div>
                                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Basic</div>
                                                <div className="text-sm font-semibold text-slate-700">₹{emp.basicSalary.toLocaleString()}</div>
                                            </div>
                                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">HRA</div>
                                                <div className="text-sm font-semibold text-slate-700">₹{emp.hra.toLocaleString()}</div>
                                            </div>
                                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Travel</div>
                                                <div className="text-sm font-semibold text-slate-700">₹{emp.travelAllowance.toLocaleString()}</div>
                                            </div>
                                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Other</div>
                                                <div className="text-sm font-semibold text-slate-700">₹{emp.otherAllowance.toLocaleString()}</div>
                                            </div>
                                            <div className="bg-sky-50 p-2 rounded-lg border border-sky-100 text-center">
                                                <div className="text-[10px] font-bold text-sky-500 uppercase tracking-wider mb-1">Overtime</div>
                                                <div className="text-sm font-semibold text-sky-700">₹{(emp.overtimeAmount || 0).toLocaleString()}</div>
                                                {emp.overtimeHours > 0 && <div className="text-[10px] text-sky-500">{emp.overtimeHours} hrs</div>}
                                            </div>
                                            <div className="bg-emerald-50 p-2 rounded-lg border border-emerald-100 text-center">
                                                <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider mb-1">Reimburse</div>
                                                <div className="text-sm font-semibold text-emerald-700">₹{(emp.reimbursementAmount || 0).toLocaleString()}</div>
                                            </div>
                                            <div className="bg-red-50 p-2 rounded-lg border border-red-100 text-center">
                                                <div className="text-[10px] font-bold text-red-400 uppercase tracking-wider mb-1">PF / PT</div>
                                                <div className="text-sm font-semibold text-red-700">₹{((emp.pfDeduction || 0) + (emp.ptDeduction || 0)).toLocaleString()}</div>
                                            </div>
                                            <div className="bg-red-50 p-2 rounded-lg border border-red-100 text-center">
                                                <div className="text-[10px] font-bold text-red-400 uppercase tracking-wider mb-1">ESIC</div>
                                                <div className="text-sm font-semibold text-red-700">₹{(emp.esicDeduction || 0).toLocaleString()}</div>
                                            </div>
                                            <div className="bg-indigo-50 p-2 rounded-lg border border-indigo-100 text-center">
                                                <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-1">Net Pay</div>
                                                <div className="text-sm font-black text-indigo-700">₹{(emp.netSalary || 0).toLocaleString()}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bottom Row: Ad-Hoc Inputs */}
                                    <div className="flex flex-wrap items-center gap-4">
                                        <div className="w-28 shrink-0">
                                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Edit Present</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max={maxDays}
                                                step="0.5"
                                                value={inputs[emp._id]?.presentDays !== undefined ? inputs[emp._id].presentDays : ''}
                                                onChange={(e) => handleInputChange(emp._id, 'presentDays', e.target.value)}
                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none text-indigo-700"
                                            />
                                        </div>
                                        <div className="w-40 shrink-0">
                                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">One-off Bonus (₹)</label>
                                            <div className="relative">
                                                <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={inputs[emp._id]?.bonus || ''}
                                                    onChange={(e) => handleInputChange(emp._id, 'bonus', e.target.value)}
                                                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm text-emerald-700 font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                                                    placeholder="0"
                                                />
                                            </div>
                                        </div>
                                        <div className="w-40 shrink-0">
                                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">One-off Deduct (₹)</label>
                                            <div className="relative">
                                                <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={inputs[emp._id]?.deduction || ''}
                                                    onChange={(e) => handleInputChange(emp._id, 'deduction', e.target.value)}
                                                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm text-rose-700 font-bold focus:ring-2 focus:ring-rose-500 outline-none"
                                                    placeholder="0"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-[200px]">
                                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Notes (Optional)</label>
                                            <input
                                                type="text"
                                                value={inputs[emp._id]?.notes || ''}
                                                onChange={(e) => handleInputChange(emp._id, 'notes', e.target.value)}
                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                                placeholder="e.g. Performance Bonus"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )})}
                            {filteredEmployees.length === 0 && (
                                <div className="text-center py-10 text-slate-500">
                                    No employees found.
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-slate-100 bg-white flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-slate-500 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg">
                        <Info className="w-4 h-4" />
                        Values entered here are applied instantly to this batch only.
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleProcess}
                            disabled={processing || loading}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-md shadow-indigo-200"
                        >
                            {processing ? "Processing..." : "Process Batch Payroll"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
