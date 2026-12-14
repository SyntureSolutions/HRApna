'use client';

import React from 'react';
import { useSession } from '@/context/SessionContext';
import ESSReimbursement from '@/components/payroll/ess-reimbursement';
import { Loader2 } from 'lucide-react';

export default function MyReimbursementsPage() {
    const { user, loading } = useSession();

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <div className="p-6 max-w-5xl mx-auto min-h-screen">
            <div className="mb-8">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Expense Reimbursements</h1>
                <p className="text-slate-500 mt-2">Manage your expense claims, upload receipts, and track approval status.</p>
            </div>
            
            <ESSReimbursement employeeId={user?.employeeRecordId || user?.id} />
        </div>
    );
}
