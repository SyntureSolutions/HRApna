'use client';

import { useState, useEffect } from 'react';
import { IndianRupee, Receipt, Plus, Loader2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

export default function ESSReimbursement({ employeeId }) {
    const [loading, setLoading] = useState(true);
    const [reimbursements, setReimbursements] = useState([]);
    const [isApplying, setIsApplying] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [uploadingFile, setUploadingFile] = useState(false);

    const [formData, setFormData] = useState({
        expenseCategory: 'Travel',
        amount: '',
        expenseDate: '',
        description: '',
        receiptUrl: ''
    });

    useEffect(() => {
        if (employeeId) fetchReimbursements();
    }, [employeeId]);

    const fetchReimbursements = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/payroll/reimbursements?employeeId=${employeeId}`);
            if (!res.ok) throw new Error("Failed to fetch reimbursements");
            const data = await res.json();
            setReimbursements(data.reimbursements || []);
        } catch (error) {
            toast.error("Error loading reimbursements");
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadingFile(true);
        const data = new FormData();
        data.append('file', file);
        data.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'unifoods');
        
        try {
            const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dqfum2awz';
            const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
                method: 'POST',
                body: data
            });
            const result = await res.json();
            if (result.secure_url) {
                setFormData(prev => ({ ...prev, receiptUrl: result.secure_url }));
                toast.success("Receipt uploaded successfully!");
            } else {
                throw new Error("Upload failed");
            }
        } catch (error) {
            toast.error("Failed to upload receipt.");
        } finally {
            setUploadingFile(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitLoading(true);
        try {
            const res = await fetch('/api/payroll/reimbursements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employee: employeeId,
                    ...formData
                })
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || "Failed to submit request");
            }

            toast.success("Reimbursement request submitted successfully!");
            setIsApplying(false);
            setFormData({ expenseCategory: 'Travel', amount: '', expenseDate: '', description: '', receiptUrl: '' });
            fetchReimbursements();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSubmitLoading(false);
        }
    };

    if (loading) {
        return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
    }

    if (isApplying) {
        return (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900">New Reimbursement Request</h2>
                        <p className="text-slate-500 text-sm">Submit your expenses for approval</p>
                    </div>
                    <button
                        onClick={() => setIsApplying(false)}
                        className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-50 rounded-lg transition-colors text-sm"
                    >
                        Cancel
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Expense Category</label>
                            <select
                                name="expenseCategory"
                                value={formData.expenseCategory}
                                onChange={handleInputChange}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none text-sm font-semibold"
                                required
                            >
                                <option value="Travel">Travel</option>
                                <option value="Medical">Medical</option>
                                <option value="Telecom/Internet">Telecom/Internet</option>
                                <option value="Office Supplies">Office Supplies</option>
                                <option value="Client Meetings">Client Meetings</option>
                                <option value="Relocation">Relocation</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Amount (₹)</label>
                            <input
                                type="number"
                                name="amount"
                                value={formData.amount}
                                onChange={handleInputChange}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none text-sm font-semibold"
                                required
                                min="1"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Expense Date</label>
                        <input
                            type="date"
                            name="expenseDate"
                            value={formData.expenseDate}
                            onChange={handleInputChange}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none text-sm font-semibold"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Description / Purpose</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            rows="3"
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none text-sm"
                            placeholder="Briefly explain the expense..."
                            required
                        ></textarea>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Receipt Document (PDF/Image)</label>
                        <div className="flex items-center gap-4">
                            <input
                                type="file"
                                accept=".pdf,image/*"
                                onChange={handleFileUpload}
                                disabled={uploadingFile}
                                className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-all"
                            />
                            {uploadingFile && <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />}
                            {formData.receiptUrl && !uploadingFile && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                        </div>
                        <p className="text-[10px] text-slate-400">Upload a scanned receipt or invoice to support your claim.</p>
                    </div>

                    <button
                        type="submit"
                        disabled={submitLoading}
                        className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-black shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2"
                    >
                        {submitLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit Claim"}
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-black text-slate-900">My Reimbursements</h2>
                    <p className="text-slate-500 text-sm">View and manage your expense claims</p>
                </div>
                <button
                    onClick={() => setIsApplying(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-sm transition-colors flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" /> New Claim
                </button>
            </div>

            {reimbursements.length === 0 ? (
                <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
                    <Receipt className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="font-bold text-slate-900 mb-1">No Claims Found</h3>
                    <p className="text-slate-500 text-sm">You haven't submitted any reimbursement requests yet.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {reimbursements.map((reimb) => (
                        <div key={reimb._id} className="p-5 border border-slate-200 rounded-xl hover:border-indigo-200 transition-colors bg-slate-50/50">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${
                                        reimb.status === 'Approved' ? 'bg-emerald-100 text-emerald-600' :
                                        reimb.status === 'Processed' ? 'bg-indigo-100 text-indigo-600' :
                                        reimb.status === 'Rejected' ? 'bg-rose-100 text-rose-600' :
                                        'bg-amber-100 text-amber-600'
                                    }`}>
                                        {reimb.status === 'Approved' ? <CheckCircle2 className="w-5 h-5" /> :
                                         reimb.status === 'Processed' ? <IndianRupee className="w-5 h-5" /> :
                                         reimb.status === 'Rejected' ? <XCircle className="w-5 h-5" /> :
                                         <AlertCircle className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900">{reimb.expenseCategory}</h4>
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            {format(new Date(reimb.expenseDate), 'MMM dd, yyyy')}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <h3 className="text-lg font-black text-slate-900">₹{reimb.amount.toLocaleString()}</h3>
                                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                                        reimb.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                                        reimb.status === 'Processed' ? 'bg-indigo-100 text-indigo-700' :
                                        reimb.status === 'Rejected' ? 'bg-rose-100 text-rose-700' :
                                        'bg-amber-100 text-amber-700'
                                    }`}>
                                        {reimb.status}
                                    </span>
                                </div>
                            </div>
                            <div className="pl-13 pt-3 border-t border-slate-100 mt-2 text-sm text-slate-600">
                                <p>{reimb.description}</p>
                                {reimb.status === 'Rejected' && reimb.rejectionReason && (
                                    <div className="mt-2 p-2 bg-rose-50 text-rose-700 text-xs rounded border border-rose-100 font-medium">
                                        Reason: {reimb.rejectionReason}
                                    </div>
                                )}
                                {reimb.status === 'Processed' && (
                                    <div className="mt-2 text-[10px] font-bold text-indigo-600 bg-indigo-50 inline-block px-2 py-1 rounded">
                                        Paid in {reimb.processedInMonth}/{reimb.processedInYear} Payroll
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
