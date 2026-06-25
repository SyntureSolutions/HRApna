'use client';

import { useState, useEffect } from 'react';
import {
    CheckCircle2, XCircle, Clock,
    Search, Filter, Loader2,
    MessageSquare, User, Calendar,
    ChevronRight, AlertCircle, Info,
    MoreHorizontal
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { useSession } from '@/context/SessionContext';

export default function AdminLeaveApprovals() {
    const { user } = useSession();
    const [loading, setLoading] = useState(true);
    const [applications, setApplications] = useState([]);
    const [selectedApp, setSelectedApp] = useState(null);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [filterStatus, setFilterStatus] = useState('Pending');

    useEffect(() => {
        fetchApplications();
    }, [filterStatus]);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/payroll/leave-applications?status=${filterStatus}`);
            if (!res.ok) throw new Error("Failed to fetch applications");
            const data = await res.json();
            setApplications(data.applications || []);
        } catch (error) {
            toast.error("Error loading leave applications");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (appId, status, reason = '') => {
        try {
            setActionLoading(true);
            const res = await fetch(`/api/payroll/leave-applications/${appId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status,
                    rejectionReason: reason,
                    approvedBy: user?.id || user?._id
                })
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || `Failed to ${status.toLowerCase()} leave`);
            }

            toast.success(`Leave ${status === 'Approved' ? 'approved' : 'rejected'} successfully`);
            setShowRejectModal(false);
            setRejectionReason('');
            setSelectedApp(null);
            fetchApplications();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setActionLoading(false);
        }
    };

    const openRejectModal = (app) => {
        setSelectedApp(app);
        setShowRejectModal(true);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Approved': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'Rejected': return 'bg-rose-50 text-rose-700 border-rose-100';
            default: return 'bg-amber-50 text-amber-700 border-amber-100';
        }
    };

    const getLeaveTypeStyle = (type) => {
        switch (type) {
            case 'Casual': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
            case 'Sick': return 'bg-rose-50 text-rose-700 border-rose-100';
            case 'Earned': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'LWP': return 'bg-amber-50 text-amber-700 border-amber-100';
            case 'Maternity': return 'bg-pink-50 text-pink-700 border-pink-100';
            case 'Paternity': return 'bg-blue-50 text-blue-700 border-blue-100';
            default: return 'bg-slate-50 text-slate-700 border-slate-100';
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                    <h1 className="text-2xl font-black text-slate-900">Leave Approvals</h1>
                    <p className="text-sm text-slate-500 mt-1">Review and approve/reject employee leave requests</p>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-xl border border-slate-100">
                    {['Pending', 'Approved', 'Rejected'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filterStatus === status
                                    ? 'bg-white text-indigo-600 shadow-sm border border-slate-200'
                                    : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Info Banner for Pending */}
            {filterStatus === 'Pending' && applications.length > 0 && (
                <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3">
                    <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-700">
                        <p className="font-bold">Action Required: {applications.length} Pending Request{applications.length !== 1 ? 's' : ''}</p>
                        <p className="mt-0.5">LWP (Leave Without Pay) will deduct from employee salary. Paid leaves deduct from annual leave balance.</p>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-20 flex flex-col items-center justify-center space-y-4">
                        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                        <p className="text-sm text-slate-500 font-medium font-mono uppercase tracking-widest">Loading Requests...</p>
                    </div>
                ) : applications.length === 0 ? (
                    <div className="p-20 flex flex-col items-center justify-center text-center space-y-4">
                        <div className="p-6 bg-slate-50 rounded-full border border-slate-100">
                            <CheckCircle2 className="w-10 h-10 text-slate-300" />
                        </div>
                        <div>
                            <p className="font-bold text-slate-900">No {filterStatus.toLowerCase()} requests</p>
                            <p className="text-xs text-slate-500 mt-1">No leave applications with status "{filterStatus}" found.</p>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50">
                                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Employee</th>
                                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Leave Type</th>
                                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Duration & Dates</th>
                                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Reason</th>
                                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Action / Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {applications.map((app) => (
                                    <tr key={app._id} className="hover:bg-slate-50/30 transition-colors group">
                                        {/* Employee */}
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-black text-xs shadow-md shadow-indigo-100 shrink-0">
                                                    {(app.employee?.personalDetails?.firstName?.[0] || '?')}
                                                    {(app.employee?.personalDetails?.lastName?.[0] || '')}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-900">
                                                        {app.employee?.personalDetails?.firstName} {app.employee?.personalDetails?.lastName}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400 font-mono">{app.employee?.employeeId}</p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Leave Type */}
                                        <td className="p-4">
                                            <div className="space-y-1.5">
                                                <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-lg border ${getLeaveTypeStyle(app.leaveType)}`}>
                                                    {app.leaveType}
                                                </span>
                                                {app.leaveType === 'LWP' && (
                                                    <div className="flex items-center gap-1 text-[10px] text-amber-600 font-medium">
                                                        <AlertCircle className="w-3 h-3" /> Salary deductible
                                                    </div>
                                                )}
                                            </div>
                                        </td>

                                        {/* Duration & Dates */}
                                        <td className="p-4">
                                            <p className="text-base font-black text-slate-900">{app.totalDays} {app.totalDays === 1 ? 'Day' : 'Days'}</p>
                                            <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                                                <span>{format(new Date(app.startDate), 'MMM dd')}</span>
                                                <ChevronRight className="w-3 h-3 text-slate-300" />
                                                <span>{format(new Date(app.endDate), 'MMM dd, yyyy')}</span>
                                            </div>
                                        </td>

                                        {/* Reason */}
                                        <td className="p-4">
                                            <p className="text-sm text-slate-600 italic line-clamp-2 max-w-[180px]">"{app.reason}"</p>
                                            {app.contactNumber && (
                                                <p className="text-[10px] text-slate-400 mt-1">📞 {app.contactNumber}</p>
                                            )}
                                        </td>

                                        {/* Action / Status */}
                                        <td className="p-4">
                                            {app.status === 'Pending' ? (
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => handleAction(app._id, 'Approved')}
                                                        disabled={actionLoading}
                                                        className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white rounded-xl transition-all border border-emerald-200 shadow-sm text-xs font-bold disabled:opacity-50"
                                                        title="Approve Leave"
                                                    >
                                                        <CheckCircle2 className="w-4 h-4" />
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => openRejectModal(app)}
                                                        disabled={actionLoading}
                                                        className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white rounded-xl transition-all border border-rose-200 shadow-sm text-xs font-bold disabled:opacity-50"
                                                        title="Reject Leave"
                                                    >
                                                        <XCircle className="w-4 h-4" />
                                                        Reject
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center gap-1">
                                                    <div className={`px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-tighter ${getStatusBadge(app.status)}`}>
                                                        {app.status}
                                                    </div>
                                                    {app.approvedAt && (
                                                        <p className="text-[10px] text-slate-400">
                                                            {format(new Date(app.approvedAt), 'MMM dd, yyyy')}
                                                        </p>
                                                    )}
                                                    {app.status === 'Rejected' && app.rejectionReason && (
                                                        <p className="text-[9px] text-rose-400 italic font-medium max-w-[120px] text-center line-clamp-2">"{app.rejectionReason}"</p>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Rejection Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in duration-300 border border-slate-200">
                        <div className="p-8">
                            <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600 mb-6 mx-auto border border-rose-100 shadow-sm">
                                <AlertCircle className="w-8 h-8" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 text-center mb-2">Reject Leave Request</h3>
                            <p className="text-sm text-slate-500 text-center mb-2">
                                Rejecting leave for <span className="font-bold text-slate-900">{selectedApp?.employee?.personalDetails?.firstName} {selectedApp?.employee?.personalDetails?.lastName}</span>
                            </p>
                            <p className="text-xs text-slate-400 text-center mb-6">
                                {selectedApp?.leaveType} · {selectedApp?.totalDays} days · {selectedApp ? format(new Date(selectedApp.startDate), 'MMM dd') : ''} – {selectedApp ? format(new Date(selectedApp.endDate), 'MMM dd, yyyy') : ''}
                            </p>

                            <textarea
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                placeholder="Reason for rejection (e.g., project deadline, insufficient coverage)..."
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none resize-none min-h-[120px]"
                                autoFocus
                            />

                            <div className="flex gap-4 mt-6">
                                <button
                                    onClick={() => { setShowRejectModal(false); setRejectionReason(''); setSelectedApp(null); }}
                                    className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-sm font-bold transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleAction(selectedApp._id, 'Rejected', rejectionReason)}
                                    disabled={!rejectionReason.trim() || actionLoading}
                                    className="flex-[2] py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl text-sm font-black shadow-lg shadow-rose-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirm Rejection"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
