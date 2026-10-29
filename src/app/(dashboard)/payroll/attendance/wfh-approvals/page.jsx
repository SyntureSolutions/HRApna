'use client';

import React, { useState, useEffect } from 'react';
import { Search, Loader2, Check, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { useSession } from '@/context/SessionContext';

export default function WFHApprovals() {
    const { user } = useSession();
    const [loading, setLoading] = useState(true);
    const [wfhRequests, setWfhRequests] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState('Pending');
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        fetchWFHRequests();
    }, []);

    const fetchWFHRequests = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/payroll/wfh-requests');
            const data = await res.json();
            if (data.success) {
                setWfhRequests(data.wfhRequests);
            }
        } catch (error) {
            toast.error("Failed to load WFH requests");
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
            const res = await fetch(`/api/payroll/wfh-requests/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status,
                    rejectionReason,
                    approvedBy: user?.id
                })
            });

            if (!res.ok) throw new Error("Action failed");

            toast.success(`WFH Request ${status}!`);
            fetchWFHRequests();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setActionLoading(null);
        }
    };

    const filteredByTab = wfhRequests.filter(r => {
        if (activeTab === 'Pending') return r.status === 'Pending';
        return r.status !== 'Pending';
    });

    const filtered = filteredByTab.filter(r => 
        r.employee?.personalDetails?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.employee?.personalDetails?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.employee?.employeeId?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return <div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
    }

    return (
        <div className="p-8 max-w-7xl mx-auto min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-50 via-white to-slate-50">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900">WFH Approvals</h1>
                        <p className="text-slate-500 text-sm mt-1">Review pending Work From Home requests</p>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200 w-full md:w-auto">
                        <Search className="w-4 h-4 text-slate-400 shrink-0" />
                        <input 
                            type="text" 
                            placeholder="Search employee..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent border-none focus:ring-0 text-sm outline-none w-full md:w-48"
                        />
                    </div>
                </div>

                <div className="flex gap-6 border-b border-slate-200 px-2">
                    <button 
                        onClick={() => setActiveTab('Pending')} 
                        className={`pb-3 font-bold text-sm tracking-wide transition-colors ${activeTab === 'Pending' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:text-slate-700'}`}
                    >
                        PENDING
                    </button>
                    <button 
                        onClick={() => setActiveTab('History')} 
                        className={`pb-3 font-bold text-sm tracking-wide transition-colors ${activeTab === 'History' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:text-slate-700'}`}
                    >
                        HISTORY
                    </button>
                </div>

                <div className="bg-white md:rounded-2xl md:border border-slate-200 overflow-hidden md:shadow-sm">
                    {/* Desktop Table View */}
                    <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="bg-slate-50 text-slate-900 uppercase text-[10px] font-black tracking-widest border-b border-slate-200">
                                <tr>
                                    <th className="p-4">Employee</th>
                                    <th className="p-4">Requested Date</th>
                                    <th className="p-4">Reason</th>
                                    <th className="p-4 text-center">{activeTab === 'Pending' ? 'Action' : 'Status'}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="p-12 text-center text-slate-400">
                                            {activeTab === 'Pending' ? 'No pending WFH requests found.' : 'No WFH history found.'}
                                        </td>
                                    </tr>
                                ) : filtered.map(r => (
                                    <tr key={r._id} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-4">
                                            <p className="font-bold text-slate-900">{r.employee?.personalDetails?.firstName} {r.employee?.personalDetails?.lastName}</p>
                                            <p className="text-[10px] text-slate-500 font-mono">{r.employee?.employeeId}</p>
                                        </td>
                                        <td className="p-4 font-semibold text-slate-700">{format(new Date(r.date), 'MMM dd, yyyy')}</td>
                                        <td className="p-4 text-xs max-w-md truncate" title={r.reason}>{r.reason}</td>
                                        <td className="p-4">
                                            <div className="flex items-center justify-center gap-2">
                                                {activeTab === 'Pending' ? (
                                                    actionLoading === r._id ? (
                                                        <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                                                    ) : (
                                                        <>
                                                            <button onClick={() => handleAction(r._id, 'Approved')} className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-lg transition-colors" title="Approve">
                                                                <Check className="w-4 h-4 font-bold" />
                                                            </button>
                                                            <button onClick={() => handleAction(r._id, 'Rejected')} className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-lg transition-colors" title="Reject">
                                                                <X className="w-4 h-4 font-bold" />
                                                            </button>
                                                        </>
                                                    )
                                                ) : (
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${r.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                                        {r.status}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="md:hidden flex flex-col gap-4 p-4">
                        {filtered.length === 0 ? (
                            <div className="p-8 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 text-sm">
                                {activeTab === 'Pending' ? 'No pending WFH requests found.' : 'No WFH history found.'}
                            </div>
                        ) : filtered.map(r => (
                            <div key={r._id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-bold text-slate-900">{r.employee?.personalDetails?.firstName} {r.employee?.personalDetails?.lastName}</p>
                                        <p className="text-[10px] text-slate-500 font-mono">{r.employee?.employeeId}</p>
                                    </div>
                                    <div className="text-right text-xs font-semibold text-slate-700 bg-slate-50 px-2 py-1 rounded-md">
                                        {format(new Date(r.date), 'MMM dd, yyyy')}
                                    </div>
                                </div>
                                <div className="text-xs text-slate-600 italic bg-slate-50/50 p-2 rounded-lg border border-slate-100">
                                    "{r.reason}"
                                </div>
                                <div className="flex items-center justify-end gap-2 mt-2 pt-3 border-t border-slate-100">
                                    {activeTab === 'Pending' ? (
                                        actionLoading === r._id ? (
                                            <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                                        ) : (
                                            <>
                                                <button onClick={() => handleAction(r._id, 'Approved')} className="flex items-center gap-1 px-4 py-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-lg transition-colors text-xs font-bold">
                                                    <Check className="w-4 h-4" /> Approve
                                                </button>
                                                <button onClick={() => handleAction(r._id, 'Rejected')} className="flex items-center gap-1 px-4 py-2 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-lg transition-colors text-xs font-bold">
                                                    <X className="w-4 h-4" /> Reject
                                                </button>
                                            </>
                                        )
                                    ) : (
                                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${r.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                            {r.status}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
