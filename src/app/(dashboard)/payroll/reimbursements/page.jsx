"use client";

import React, { useState, useEffect } from 'react';
import { IndianRupee, Search, CheckCircle2, XCircle, AlertCircle, Loader2, Check, X, FileText, Eye, Calendar } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format, startOfWeek, endOfWeek, isSameWeek } from 'date-fns';
import { useSession } from '@/context/SessionContext';

export default function ReimbursementApprovals() {
    const { user } = useSession();
    const [loading, setLoading] = useState(true);
    const [reimbursements, setReimbursements] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        fetchReimbursements();
    }, []);

    const fetchReimbursements = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/payroll/reimbursements?status=Pending');
            const data = await res.json();
            if (data.success) {
                setReimbursements(data.reimbursements);
            }
        } catch (error) {
            toast.error("Failed to load reimbursements");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, status) => {
        let rejectionReason = "";
        if (status === 'Rejected') {
            rejectionReason = window.prompt("Reason for rejection:");
            if (rejectionReason === null) return; // cancelled
        }

        setActionLoading(id);
        try {
            const res = await fetch(`/api/payroll/reimbursements/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status,
                    rejectionReason,
                    approvedBy: user?.id
                })
            });

            if (!res.ok) throw new Error("Action failed");

            toast.success(`Reimbursement ${status}!`);
            fetchReimbursements();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setActionLoading(null);
        }
    };

    const filtered = reimbursements.filter(r => 
        r.employee?.personalDetails?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.employee?.personalDetails?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.employee?.employeeId?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Grouping Logic by Week
    const groupedByWeek = filtered.reduce((acc, curr) => {
        const date = new Date(curr.date || curr.createdAt);
        const weekStart = startOfWeek(date, { weekStartsOn: 1 }); // Monday start
        const weekEnd = endOfWeek(date, { weekStartsOn: 1 });
        const weekKey = `${format(weekStart, 'MMM dd, yyyy')} - ${format(weekEnd, 'MMM dd, yyyy')}`;
        
        if (!acc[weekKey]) {
            acc[weekKey] = { items: [], total: 0 };
        }
        acc[weekKey].items.push(curr);
        acc[weekKey].total += curr.amount || 0;
        return acc;
    }, {});

    // Sort weeks descending (most recent first)
    const sortedWeekKeys = Object.keys(groupedByWeek).sort((a, b) => {
        const dateA = new Date(a.split(' - ')[0]);
        const dateB = new Date(b.split(' - ')[0]);
        return dateB - dateA;
    });

    return (
        <div className="p-8 max-w-7xl mx-auto min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-50 via-white to-slate-50">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
                        <IndianRupee className="w-8 h-8 text-indigo-600 bg-indigo-100 p-1.5 rounded-xl" />
                        Reimbursement Approvals
                    </h1>
                    <p className="text-slate-500 font-medium mt-1">Review and process employee expense claims grouped by week</p>
                </div>

                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search employee..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all shadow-sm"
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
                </div>
            ) : sortedWeekKeys.length === 0 ? (
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200 p-16 text-center shadow-xl shadow-indigo-100/20">
                    <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-12 h-12 text-indigo-300" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">You're all caught up!</h2>
                    <p className="text-slate-500 font-medium max-w-sm mx-auto">There are no pending reimbursement requests for any week. Great job keeping the queue clean.</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {sortedWeekKeys.map(weekKey => (
                        <div key={weekKey} className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden group">
                            {/* Week Header */}
                            <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="bg-indigo-100 text-indigo-700 p-2 rounded-lg">
                                        <Calendar className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Week Period</p>
                                        <h3 className="text-lg font-black text-slate-800">{weekKey}</h3>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Claims</p>
                                    <p className="text-xl font-black text-emerald-600">₹{groupedByWeek[weekKey].total.toLocaleString()}</p>
                                </div>
                            </div>
                            
                            {/* Week Items */}
                            <div className="divide-y divide-slate-50">
                                {groupedByWeek[weekKey].items.map((r) => (
                                    <div key={r._id} className="p-6 hover:bg-slate-50/50 transition-colors flex flex-col lg:flex-row gap-6 items-start lg:items-center">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                                                    {r.employee?.personalDetails?.firstName?.charAt(0) || '?'}
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-slate-900 truncate">
                                                        {r.employee?.personalDetails?.firstName} {r.employee?.personalDetails?.lastName}
                                                    </h3>
                                                    <p className="text-xs text-slate-500 font-medium">Emp ID: {r.employee?.employeeId}</p>
                                                </div>
                                                <span className="ml-2 px-3 py-1 bg-amber-50 text-amber-600 text-xs font-black uppercase tracking-wider rounded-full border border-amber-200">
                                                    {r.type}
                                                </span>
                                            </div>
                                            
                                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 mt-3">
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                    <div>
                                                        <p className="text-xs text-slate-400 font-medium mb-1">Date incurred</p>
                                                        <p className="text-sm font-semibold text-slate-700">{format(new Date(r.date || r.createdAt), 'dd MMM yyyy')}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-slate-400 font-medium mb-1">Amount</p>
                                                        <p className="text-sm font-black text-emerald-600">₹{r.amount.toLocaleString()}</p>
                                                    </div>
                                                    <div className="col-span-2">
                                                        <p className="text-xs text-slate-400 font-medium mb-1">Description / Remarks</p>
                                                        <p className="text-sm font-medium text-slate-700 line-clamp-1">{r.remarks || "No details provided"}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 w-full lg:w-auto shrink-0 border-t lg:border-t-0 border-slate-100 pt-4 lg:pt-0">
                                            {r.attachmentUrl ? (
                                                <a href={r.attachmentUrl} target="_blank" rel="noopener noreferrer" 
                                                   className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-indigo-600 rounded-xl font-medium transition-all shadow-sm">
                                                    <Eye className="w-4 h-4" /> View Bill
                                                </a>
                                            ) : (
                                                <span className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-100 text-slate-400 rounded-xl font-medium">
                                                    <FileText className="w-4 h-4" /> No Receipt
                                                </span>
                                            )}
                                            
                                            <button
                                                onClick={() => handleAction(r._id, 'Approved')}
                                                disabled={actionLoading === r._id}
                                                className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition-all shadow-sm shadow-emerald-200 disabled:opacity-50"
                                            >
                                                {actionLoading === r._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                                                Approve
                                            </button>
                                            
                                            <button
                                                onClick={() => handleAction(r._id, 'Rejected')}
                                                disabled={actionLoading === r._id}
                                                className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl font-medium transition-all shadow-sm disabled:opacity-50"
                                            >
                                                <X className="w-4 h-4" />
                                                Reject
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}