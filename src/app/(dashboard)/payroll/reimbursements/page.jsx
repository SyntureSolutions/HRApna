'use client';

import React, { useState, useEffect } from 'react';
import { IndianRupee, Search, CheckCircle2, XCircle, AlertCircle, Loader2, Check, X, FileText, Eye } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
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

    if (loading) {
        return <div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
    }

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900">Reimbursement Approvals</h1>
                        <p className="text-slate-500 text-sm mt-1">Review pending employee expense claims</p>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
                        <Search className="w-4 h-4 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Search employee..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent border-none focus:ring-0 text-sm outline-none w-48"
                        />
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50 text-slate-900 uppercase text-[10px] font-black tracking-widest border-b border-slate-200">
                            <tr>
                                <th className="p-4">Employee</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Date</th>
                                <th className="p-4">Description</th>
                                <th className="p-4">Receipt</th>
                                <th className="p-4 text-right">Amount</th>
                                <th className="p-4 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="p-12 text-center text-slate-400">
                                        No pending reimbursements found.
                                    </td>
                                </tr>
                            ) : filtered.map(r => (
                                <tr key={r._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4">
                                        <p className="font-bold text-slate-900">{r.employee?.personalDetails?.firstName} {r.employee?.personalDetails?.lastName}</p>
                                        <p className="text-[10px] text-slate-500 font-mono">{r.employee?.employeeId}</p>
                                    </td>
                                    <td className="p-4 font-semibold text-slate-700">{r.expenseCategory}</td>
                                    <td className="p-4 text-xs">{format(new Date(r.expenseDate), 'MMM dd, yyyy')}</td>
                                    <td className="p-4 text-xs max-w-xs truncate" title={r.description}>{r.description}</td>
                                    <td className="p-4">
                                        {r.receiptUrl ? (
                                            <a href={r.receiptUrl} target="_blank" rel="noreferrer" className="block w-12 h-12 rounded-lg border border-slate-200 overflow-hidden hover:ring-2 hover:ring-indigo-500 transition-all bg-slate-50 relative group">
                                                {r.receiptUrl.toLowerCase().endsWith('.pdf') ? (
                                                    <div className="w-full h-full flex flex-col items-center justify-center text-rose-500 bg-rose-50">
                                                        <FileText className="w-5 h-5" />
                                                        <span className="text-[8px] font-black mt-1">PDF</span>
                                                    </div>
                                                ) : (
                                                    <img src={r.receiptUrl} alt="Receipt" className="w-full h-full object-cover" />
                                                )}
                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                                    <Eye className="w-4 h-4 text-white" />
                                                </div>
                                            </a>
                                        ) : (
                                            <span className="text-slate-400 text-xs italic px-2 py-1 bg-slate-50 rounded-md">No receipt</span>
                                        )}
                                    </td>
                                    <td className="p-4 text-right font-black text-slate-900">₹{r.amount.toLocaleString()}</td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-center gap-2">
                                            {actionLoading === r._id ? (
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
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
