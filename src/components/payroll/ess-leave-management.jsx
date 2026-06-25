'use client';

import { useState, useEffect } from 'react';
import {
    Calendar, FileText, Clock,
    Plus, Loader2, CheckCircle2,
    XCircle, AlertCircle, ChevronRight,
    CalendarDays, Info, TrendingDown, Shield,
    RefreshCw, X
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const LEAVE_COLORS = {
    Casual: { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-700', badge: 'bg-indigo-100', dot: 'bg-indigo-500' },
    Sick: { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', badge: 'bg-rose-100', dot: 'bg-rose-500' },
    Earned: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', badge: 'bg-emerald-100', dot: 'bg-emerald-500' },
    LWP: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', badge: 'bg-amber-100', dot: 'bg-amber-500' },
    default: { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700', badge: 'bg-slate-100', dot: 'bg-slate-500' },
};

export default function ESSLeaveManagement({ employeeId }) {
    const [activeView, setActiveView] = useState('list');
    const [loading, setLoading] = useState(true);
    const [balanceLoading, setBalanceLoading] = useState(true);
    const [applications, setApplications] = useState([]);
    const [leaveBalances, setLeaveBalances] = useState([]);
    const [submitLoading, setSubmitLoading] = useState(false);

    const [formData, setFormData] = useState({
        leaveType: 'Casual',
        startDate: '',
        endDate: '',
        reason: '',
        contactNumber: '',
        addressDuringLeave: '',
        isAdvanceLeave: false,
    });

    useEffect(() => {
        if (employeeId) {
            fetchMyLeaves();
            fetchLeaveBalance();
        }
    }, [employeeId]);

    const fetchLeaveBalance = async () => {
        try {
            setBalanceLoading(true);
            const res = await fetch(`/api/payroll/leave-balance?employeeId=${employeeId}`);
            const data = await res.json();
            if (data.success) {
                setLeaveBalances(data.leaveTypes || []);
            }
        } catch (error) {
            console.error('Error fetching leave balance:', error);
        } finally {
            setBalanceLoading(false);
        }
    };

    const fetchMyLeaves = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/payroll/leave-applications?employeeId=${employeeId}`);
            if (!res.ok) throw new Error("Failed to fetch leaves");
            const data = await res.json();
            setApplications(data.applications || []);
        } catch (error) {
            toast.error("Error loading leave history");
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const calculateTotalDays = () => {
        if (formData.startDate && formData.endDate) {
            const start = new Date(formData.startDate);
            const end = new Date(formData.endDate);
            if (end < start) return 0;
            const diffTime = Math.abs(end - start);
            return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        }
        return 0;
    };

    const getSelectedBalance = () => {
        return leaveBalances.find(b => b.code === formData.leaveType);
    };

    const hasSufficientBalance = () => {
        const bal = getSelectedBalance();
        if (!bal) return true;
        if (bal.isUnlimited) return true;
        return bal.remaining >= calculateTotalDays();
    };

    const handleApplyLeave = async (e) => {
        e.preventDefault();
        const totalDays = calculateTotalDays();
        if (totalDays <= 0) {
            toast.error("End date must be on or after start date");
            return;
        }

        try {
            setSubmitLoading(true);
            const res = await fetch('/api/payroll/leave-applications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    employeeId,
                    totalDays
                })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to submit");

            toast.success("Leave application submitted! Waiting for approval.");
            setActiveView('list');
            fetchMyLeaves();
            fetchLeaveBalance();
            setFormData({
                leaveType: 'Casual',
                startDate: '',
                endDate: '',
                reason: '',
                contactNumber: '',
                addressDuringLeave: '',
                isAdvanceLeave: false,
            });
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSubmitLoading(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Approved': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'Rejected': return 'bg-rose-50 text-rose-700 border-rose-200';
            case 'Cancelled': return 'bg-slate-50 text-slate-600 border-slate-200';
            default: return 'bg-amber-50 text-amber-700 border-amber-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Approved': return <CheckCircle2 className="w-4 h-4" />;
            case 'Rejected': return <XCircle className="w-4 h-4" />;
            case 'Cancelled': return <X className="w-4 h-4" />;
            default: return <Clock className="w-4 h-4" />;
        }
    };

    // ─── APPLY FORM VIEW ───────────────────────────────────────────────────────
    if (activeView === 'apply') {
        const totalDays = calculateTotalDays();
        const selectedBal = getSelectedBalance();
        const sufficient = hasSufficientBalance();

        return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">New Leave Application</h2>
                        <p className="text-xs text-slate-500 mt-1">Fill in the details below and submit for approval</p>
                    </div>
                    <button
                        onClick={() => setActiveView('list')}
                        className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                        <X className="w-4 h-4" /> Cancel
                    </button>
                </div>

                {/* Balance Summary Bar */}
                {!balanceLoading && leaveBalances.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {leaveBalances.map(bal => {
                            const c = LEAVE_COLORS[bal.code] || LEAVE_COLORS.default;
                            const isSelected = formData.leaveType === bal.code;
                            return (
                                <button
                                    key={bal.code}
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, leaveType: bal.code }))}
                                    className={`p-3 rounded-xl border-2 text-left transition-all ${isSelected ? `${c.border} ${c.bg}` : 'border-slate-100 bg-white hover:border-slate-200'}`}
                                >
                                    <div className={`text-[10px] font-black uppercase tracking-widest ${isSelected ? c.text : 'text-slate-500'}`}>{bal.icon}</div>
                                    <div className={`text-xl font-black mt-1 ${isSelected ? c.text : 'text-slate-800'}`}>
                                        {bal.isUnlimited ? '∞' : bal.remaining}
                                    </div>
                                    <div className="text-[10px] text-slate-400 font-medium">
                                        {bal.isUnlimited ? 'Unpaid' : `of ${bal.entitled} days`}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <form onSubmit={handleApplyLeave} className="p-8 space-y-6">
                        {/* Leave Type */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Leave Type</label>
                            <select
                                name="leaveType"
                                value={formData.leaveType}
                                onChange={handleInputChange}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none"
                                required
                            >
                                <option value="Casual">Casual Leave (CL) – Use your annual casual quota</option>
                                <option value="Sick">Sick Leave (SL) – For medical reasons</option>
                                <option value="Earned">Earned Leave (EL) – For earned/privilege leave</option>
                                <option value="LWP">Leave Without Pay (LWP) – No balance deduction, salary cut applies</option>
                                <option value="Maternity">Maternity Leave</option>
                                <option value="Paternity">Paternity Leave</option>
                                <option value="Bereavement">Bereavement Leave</option>
                                <option value="Other">Other</option>
                            </select>

                            {/* Balance info for selected type */}
                            {selectedBal && (
                                <div className={`flex items-center gap-2 p-3 rounded-xl text-xs font-medium ${selectedBal.isUnlimited ? 'bg-amber-50 text-amber-700 border border-amber-100' : sufficient ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                                    {selectedBal.isUnlimited
                                        ? <><Info className="w-4 h-4 shrink-0" /> LWP means salary will be deducted for these days. No leave balance is used.</>
                                        : sufficient
                                            ? <><CheckCircle2 className="w-4 h-4 shrink-0" /> You have <strong>{selectedBal.remaining} days</strong> remaining ({selectedBal.used} used of {selectedBal.entitled})</>
                                            : <><AlertCircle className="w-4 h-4 shrink-0" /> Insufficient balance! Only <strong>{selectedBal.remaining} days</strong> available. Consider applying LWP for the excess days.</>
                                    }
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Start Date</label>
                                <input
                                    type="date"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleInputChange}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">End Date</label>
                                <input
                                    type="date"
                                    name="endDate"
                                    value={formData.endDate}
                                    onChange={handleInputChange}
                                    min={formData.startDate || new Date().toISOString().split('T')[0]}
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Contact Number During Leave</label>
                                <input
                                    type="tel"
                                    name="contactNumber"
                                    value={formData.contactNumber}
                                    onChange={handleInputChange}
                                    placeholder="Your phone number"
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Address During Leave <span className="text-slate-300 font-normal">(optional)</span></label>
                                <input
                                    type="text"
                                    name="addressDuringLeave"
                                    value={formData.addressDuringLeave}
                                    onChange={handleInputChange}
                                    placeholder="Where will you be?"
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Reason for Leave <span className="text-rose-400">*</span></label>
                            <textarea
                                name="reason"
                                value={formData.reason}
                                onChange={handleInputChange}
                                rows={3}
                                placeholder="Please provide a brief reason for your leave..."
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none resize-none"
                                required
                            />
                        </div>

                        {/* Duration Preview */}
                        {totalDays > 0 && (
                            <div className={`p-4 rounded-xl border flex items-center justify-between ${!sufficient && !selectedBal?.isUnlimited ? 'bg-rose-50 border-rose-200' : 'bg-indigo-50 border-indigo-100'}`}>
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white rounded-lg shadow-sm text-indigo-600">
                                        <CalendarDays className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className={`text-xs font-bold uppercase tracking-wider ${!sufficient && !selectedBal?.isUnlimited ? 'text-rose-600' : 'text-indigo-600'}`}>Total Duration</p>
                                        <p className={`text-2xl font-black ${!sufficient && !selectedBal?.isUnlimited ? 'text-rose-900' : 'text-indigo-900'}`}>{totalDays} {totalDays === 1 ? 'Day' : 'Days'}</p>
                                    </div>
                                </div>
                                {selectedBal && !selectedBal.isUnlimited && (
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500">Balance after</p>
                                        <p className={`text-lg font-black ${(selectedBal.remaining - totalDays) < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                                            {selectedBal.remaining - totalDays} days
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex gap-4 pt-2">
                            <button
                                type="button"
                                onClick={() => setActiveView('list')}
                                className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitLoading || (!hasSufficientBalance() && formData.leaveType !== 'LWP' && formData.leaveType !== 'Maternity' && formData.leaveType !== 'Paternity' && formData.leaveType !== 'Bereavement' && formData.leaveType !== 'Other')}
                                className="flex-[2] py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white rounded-xl text-sm font-black shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
                            >
                                {submitLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Application'}
                            </button>
                        </div>

                        {!hasSufficientBalance() && !selectedBal?.isUnlimited && (
                            <p className="text-center text-xs text-rose-600 font-medium">
                                ⚠️ Insufficient balance for this leave type. Please reduce days or switch to LWP (Leave Without Pay).
                            </p>
                        )}
                    </form>
                </div>
            </div>
        );
    }

    // ─── LIST VIEW ─────────────────────────────────────────────────────────────
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">My Leaves</h2>
                    <p className="text-xs text-slate-500 mt-1">View your leave history and apply for new leave</p>
                </div>
                <button
                    onClick={() => setActiveView('apply')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 transition-all"
                >
                    <Plus className="w-4 h-4" /> Apply Leave
                </button>
            </div>

            {/* Leave Balance Cards */}
            {balanceLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-24 bg-slate-100 rounded-2xl animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {leaveBalances.map(bal => {
                        const c = LEAVE_COLORS[bal.code] || LEAVE_COLORS.default;
                        const pct = bal.isUnlimited ? 100 : bal.entitled > 0 ? Math.round((bal.remaining / bal.entitled) * 100) : 0;
                        return (
                            <div key={bal.code} className={`p-4 rounded-2xl border ${c.border} ${c.bg} relative overflow-hidden`}>
                                <div className="flex justify-between items-start mb-2">
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${c.text}`}>{bal.icon}</span>
                                    {bal.isUnlimited && <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${c.badge} ${c.text}`}>Deductible</span>}
                                </div>
                                <p className={`text-2xl font-black ${c.text}`}>
                                    {bal.isUnlimited ? '∞' : bal.remaining}
                                </p>
                                <p className="text-[10px] text-slate-500 font-medium">{bal.isUnlimited ? 'No quota limit' : `of ${bal.entitled} days left`}</p>
                                {!bal.isUnlimited && (
                                    <div className="mt-3 h-1 bg-white/60 rounded-full overflow-hidden">
                                        <div className={`h-full rounded-full ${c.dot}`} style={{ width: `${pct}%` }} />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Applications Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-slate-900 text-sm">Leave History</h3>
                    <button onClick={() => { fetchMyLeaves(); fetchLeaveBalance(); }} className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors rounded-lg hover:bg-indigo-50">
                        <RefreshCw className="w-4 h-4" />
                    </button>
                </div>

                {loading ? (
                    <div className="p-20 flex flex-col items-center justify-center space-y-4">
                        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                        <p className="text-sm text-slate-500 font-medium">Loading your leaves...</p>
                    </div>
                ) : applications.length === 0 ? (
                    <div className="p-20 flex flex-col items-center justify-center text-center space-y-4">
                        <div className="p-4 bg-slate-50 rounded-full">
                            <Calendar className="w-8 h-8 text-slate-300" />
                        </div>
                        <div>
                            <p className="font-bold text-slate-900">No leave applications yet</p>
                            <p className="text-xs text-slate-500 mt-1 max-w-[220px]">Click "Apply Leave" to submit your first leave request.</p>
                        </div>
                        <button
                            onClick={() => setActiveView('apply')}
                            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold"
                        >
                            <Plus className="w-4 h-4" /> Apply Leave
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50">
                                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Leave Type</th>
                                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Dates</th>
                                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Days</th>
                                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Status</th>
                                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {applications.map((app) => {
                                    const c = LEAVE_COLORS[app.leaveType] || LEAVE_COLORS.default;
                                    return (
                                        <tr key={app._id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-8 h-8 ${c.bg} border ${c.border} rounded-lg flex items-center justify-center ${c.text} font-black text-[10px]`}>
                                                        {app.leaveType === 'LWP' ? 'LWP' : app.leaveType[0]}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-900">{app.leaveType}</p>
                                                        {app.leaveType === 'LWP' && <p className="text-[10px] text-amber-600 font-medium">Salary deductible</p>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <p className="text-sm text-slate-700 font-medium">
                                                    {format(new Date(app.startDate), 'MMM dd')} – {format(new Date(app.endDate), 'MMM dd, yyyy')}
                                                </p>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-sm font-bold text-slate-900">{app.totalDays}</span>
                                            </td>
                                            <td className="p-4">
                                                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${getStatusStyle(app.status)}`}>
                                                    {getStatusIcon(app.status)}
                                                    {app.status}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                {app.status === 'Rejected' && app.rejectionReason ? (
                                                    <p className="text-xs text-rose-600 font-medium flex items-center gap-1">
                                                        <AlertCircle className="w-3 h-3 shrink-0" /> {app.rejectionReason}
                                                    </p>
                                                ) : (
                                                    <p className="text-xs text-slate-400 italic truncate max-w-[160px]">{app.reason}</p>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Info Note */}
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex gap-3">
                <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div className="text-xs text-blue-700">
                    <p className="font-bold mb-1">How Leave Approval Works</p>
                    <p>1. You submit a leave application → 2. Your Supervisor or HR reviews and approves/rejects → 3. Once approved, your leave balance is deducted and attendance is updated → 4. Payroll reflects the leave in your payslip.</p>
                    <p className="mt-1 font-medium">LWP (Leave Without Pay) does not deduct from your leave balance but will reduce your monthly salary proportionally.</p>
                </div>
            </div>
        </div>
    );
}
