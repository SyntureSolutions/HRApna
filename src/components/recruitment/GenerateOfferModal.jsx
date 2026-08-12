"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
    FileText, Calendar, Building2, 
    XCircle, Loader2, IndianRupee,
    Clock, CheckSquare, Target
} from "lucide-react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function GenerateOfferModal({ isOpen, onClose, candidate, onSuccess }) {
    const [submitting, setSubmitting] = useState(false);
    
    // Compensation State
    const [department, setDepartment] = useState("");
    const [basic, setBasic] = useState("");
    const [hra, setHra] = useState("");
    const [travelAllowance, setTravelAllowance] = useState("");
    const [otherAllowance, setOtherAllowance] = useState("");
    
    // Deductions
    const [pfApplicable, setPfApplicable] = useState(false);
    const [ptApplicable, setPtApplicable] = useState(false);
    
    // Rules State
    const [joiningDate, setJoiningDate] = useState("");
    const [workingHours, setWorkingHours] = useState("9");
    const [attendanceRequired, setAttendanceRequired] = useState(true);
    const [casualLeave, setCasualLeave] = useState("12");
    const [sickLeave, setSickLeave] = useState("12");

    if (!isOpen || !candidate) return null;

    const totalMonthly = Number(basic || 0) + Number(hra || 0) + Number(travelAllowance || 0) + Number(otherAllowance || 0);
    const totalCTC = totalMonthly * 12;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!joiningDate) {
            return toast.error("Please set a Joining Date");
        }
        if (totalCTC === 0) {
            return toast.error("Please enter Salary details");
        }

        try {
            setSubmitting(true);
            const payload = {
                candidateId: candidate._id,
                jobTitle: candidate.appliedRole || candidate.jobRequisition?.title || "Employee",
                department,
                joiningDate,
                salary: {
                    amount: totalCTC,
                    breakdown: {
                        basic: Number(basic || 0),
                        hra: Number(hra || 0),
                        travelAllowance: Number(travelAllowance || 0),
                        otherAllowance: Number(otherAllowance || 0),
                        pfApplicable,
                        ptApplicable
                    }
                },
                preOnboardingRules: {
                    workingHours: Number(workingHours),
                    attendanceRequired,
                    leaveQuotas: {
                        casual: Number(casualLeave),
                        sick: Number(sickLeave)
                    }
                }
            };

            const res = await fetch(`/api/recruitment/candidates/${candidate._id}/offer`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to generate offer");
            }

            toast.success("Offer Generated & Emailed to Candidate!");
            onSuccess();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-[8px]"
                onClick={onClose}
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white rounded-[40px] w-full max-w-4xl shadow-3xl border border-white/20 overflow-hidden relative z-10 max-h-[90vh] overflow-y-auto"
            >
                <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 p-8 flex items-center justify-between z-20">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-xl shadow-indigo-200">
                            <FileText className="w-7 h-7" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none uppercase">Generate Offer & Pre-Onboard</h2>
                            <p className="text-slate-500 text-sm font-medium mt-1 uppercase tracking-widest">{candidate.name}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-2xl transition-all text-slate-400">
                        <XCircle className="w-8 h-8" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-10">
                    
                    {/* SECTION 1: COMPENSATION */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                            <IndianRupee className="w-5 h-5 text-indigo-500" />
                            <h3 className="text-lg font-bold text-slate-800 uppercase tracking-widest">Salary Structure (Monthly)</h3>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Basic Salary (₹)</label>
                                <Input type="number" value={basic} onChange={e => setBasic(e.target.value)} placeholder="0" className="h-14 font-bold bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">HRA (₹)</label>
                                <Input type="number" value={hra} onChange={e => setHra(e.target.value)} placeholder="0" className="h-14 font-bold bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Travel Allowance (₹)</label>
                                <Input type="number" value={travelAllowance} onChange={e => setTravelAllowance(e.target.value)} placeholder="0" className="h-14 font-bold bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Other Allowances (₹)</label>
                                <Input type="number" value={otherAllowance} onChange={e => setOtherAllowance(e.target.value)} placeholder="0" className="h-14 font-bold bg-slate-50/50" />
                            </div>
                        </div>

                        {/* DEDUCTIONS */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                            <div className="bg-white p-4 rounded-2xl border border-slate-200">
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">PF Deduction Applicable?</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" checked={pfApplicable} onChange={() => setPfApplicable(true)} className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                                        <span className="text-sm font-semibold text-slate-700">Yes</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" checked={!pfApplicable} onChange={() => setPfApplicable(false)} className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                                        <span className="text-sm font-semibold text-slate-700">No</span>
                                    </label>
                                </div>
                            </div>
                            <div className="bg-white p-4 rounded-2xl border border-slate-200">
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">PT (Prof. Tax) Applicable?</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" checked={ptApplicable} onChange={() => setPtApplicable(true)} className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                                        <span className="text-sm font-semibold text-slate-700">Yes</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" checked={!ptApplicable} onChange={() => setPtApplicable(false)} className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                                        <span className="text-sm font-semibold text-slate-700">No</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-3xl border border-indigo-100 flex justify-between items-center">
                            <div>
                                <p className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.2em]">Calculated Annual CTC</p>
                                <p className="text-sm font-medium text-indigo-900 mt-1">This will be printed on the Main Offer Letter</p>
                            </div>
                            <div className="text-3xl font-black text-indigo-600">
                                ₹ {totalCTC.toLocaleString()}
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2: PRE-ONBOARDING RULES */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                            <Target className="w-5 h-5 text-emerald-500" />
                            <h3 className="text-lg font-bold text-slate-800 uppercase tracking-widest">Compliance & Rules</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2">
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Department</label>
                                <Input type="text" value={department} onChange={e => setDepartment(e.target.value)} placeholder="e.g. Engineering, Sales" className="h-14 font-bold bg-slate-50/50" />
                            </div>
                            
                            <div>
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Joining Date *</label>
                                <Input type="date" required value={joiningDate} onChange={e => setJoiningDate(e.target.value)} className="h-14 font-bold bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Working Hours / Day</label>
                                <Input type="number" required value={workingHours} onChange={e => setWorkingHours(e.target.value)} className="h-14 font-bold bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Attendance Required</label>
                                <select 
                                    value={attendanceRequired ? "yes" : "no"} 
                                    onChange={e => setAttendanceRequired(e.target.value === "yes")}
                                    className="w-full h-14 px-4 rounded-xl border border-slate-200 bg-slate-50/50 font-bold outline-none focus:border-indigo-500"
                                >
                                    <option value="yes">Yes, Track Attendance</option>
                                    <option value="no">No</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                            <div>
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Annual Casual Leaves</label>
                                <Input type="number" value={casualLeave} onChange={e => setCasualLeave(e.target.value)} className="h-14 font-bold bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Annual Sick Leaves</label>
                                <Input type="number" value={sickLeave} onChange={e => setSickLeave(e.target.value)} className="h-14 font-bold bg-slate-50/50" />
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-4 pt-6 border-t border-slate-100">
                        <Button type="button" variant="ghost" onClick={onClose} className="flex-1 h-16 rounded-2xl font-black uppercase tracking-widest">Cancel</Button>
                        <Button 
                            type="submit" 
                            disabled={submitting}
                            className="flex-[2] h-16 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-xl shadow-indigo-200 font-black uppercase tracking-widest text-sm"
                        >
                            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Generate Offer & Dispatch"}
                        </Button>
                    </div>

                </form>
            </motion.div>
        </div>
    );
}
