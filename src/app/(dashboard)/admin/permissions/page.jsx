"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Loader2, ShieldAlert, Check, X, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useSession } from '@/context/SessionContext';

const AVAILABLE_MODULES = [
    // ESS & Self Service
    { id: "My Portal", label: "My Portal", category: "ESS & Self Service" },
    { id: "My Timesheet", label: "My Timesheet", category: "ESS & Self Service" },
    { id: "My Reimbursements", label: "My Reimbursements", category: "ESS & Self Service" },
    { id: "HR Helpdesk", label: "HR Helpdesk", category: "ESS & Self Service" },
    { id: "Attendance Punch", label: "Attendance Punch", category: "ESS & Self Service" },

    // Core HR
    { id: "Employee Directory", label: "Employee Directory", category: "Core HR" },
    { id: "Attendance Directory", label: "Attendance Directory", category: "Core HR" },
    { id: "Shift Management", label: "Shift Management", category: "Core HR" },
    { id: "Project Management", label: "Project Management", category: "Core HR" },

    // Leave & Approvals
    { id: "Leave Stats", label: "Leave Stats", category: "Leave & Approvals" },
    { id: "Leave Approvals", label: "Leave Approvals", category: "Leave & Approvals" },
    { id: "WFH Approvals", label: "WFH Approvals", category: "Leave & Approvals" },
    { id: "Field Visit Approvals", label: "Field Visit Approvals", category: "Leave & Approvals" },
    { id: "Timesheet Approvals", label: "Timesheet Approvals", category: "Leave & Approvals" },
    { id: "Reimbursement Approvals", label: "Reimbursement Approvals", category: "Leave & Approvals" },
    { id: "Holiday Management", label: "Holiday Management", category: "Leave & Approvals" },

    // Payroll & Finance
    { id: "Run Payroll (Batch)", label: "Run Payroll (Batch)", category: "Payroll & Finance" },
    { id: "Payslip Generation", label: "Payslip Generation", category: "Payroll & Finance" },
    { id: "Payroll Reports", label: "Payroll Reports", category: "Payroll & Finance" },
    { id: "Tax Documents", label: "Tax Documents", category: "Payroll & Finance" },
    { id: "Payroll Settings", label: "Payroll Settings", category: "Payroll & Finance" },
    { id: "Vendor Management", label: "Vendor Management", category: "Payroll & Finance" },

    // Talent
    { id: "Recruitment", label: "Recruitment (ATS)", category: "Talent" },

    // Operations & Admin
    { id: "Admin Dashboard", label: "Admin Dashboard", category: "Operations & Admin" },
    { id: "CRM Management", label: "CRM Management", category: "Operations & Admin" },
    { id: "User Management", label: "User Management", category: "Operations & Admin" },
    { id: "Geo Location Settings", label: "Geo Location Settings", category: "Operations & Admin" },
    { id: "Permissions & Access", label: "Permissions & Access", category: "Operations & Admin" }
];

const ROLES = [
    { id: 'org_admin', label: 'Org Admin', color: 'bg-indigo-100 text-indigo-700' },
    { id: 'hr', label: 'HR Manager', color: 'bg-emerald-100 text-emerald-700' },
    { id: 'supervisor', label: 'Supervisor', color: 'bg-blue-100 text-blue-700' },
    { id: 'employee', label: 'Employee', color: 'bg-slate-100 text-slate-700' }
];

export default function PermissionsPage() {
    const { user } = useSession();
    const [permissions, setPermissions] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchPermissions();
    }, []);

    const fetchPermissions = async () => {
        try {
            const res = await fetch('/api/admin/permissions?_t=' + Date.now(), { cache: 'no-store' });
            const data = await res.json();
            
            // Format into an easily queryable object: { hr: ['Module1', 'Module2'], employee: [...] }
            const permMap = {};
            if (Array.isArray(data)) {
                data.forEach(p => {
                    permMap[p.role] = p.allowedModules || [];
                });
            }
            setPermissions(permMap);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load permissions");
        } finally {
            setLoading(false);
        }
    };

    const togglePermission = async (roleId, moduleId) => {
        // Calculate new permissions
        const rolePerms = permissions[roleId] || [];
        const hasAccess = rolePerms.includes(moduleId);
        let newRolePerms;
        if (hasAccess) {
            newRolePerms = rolePerms.filter(m => m !== moduleId);
        } else {
            newRolePerms = [...rolePerms, moduleId];
        }
        
        // Update local state instantly for snappy UI
        setPermissions(prev => ({ ...prev, [roleId]: newRolePerms }));
        
        // Auto-save to database
        try {
            setSaving(roleId);
            const res = await fetch('/api/admin/permissions', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    role: roleId,
                    allowedModules: newRolePerms
                })
            });
            if (!res.ok) throw new Error('Failed to save');
            toast.success('Permissions updated successfully!');
            
            // Also update layout.jsx's view if we are changing our own role!
            if (roleId === user?.role) {
               // A simple page reload is the easiest way to sync the sidebar layout
               window.location.reload();
            }
        } catch (e) {
            console.error(e);
            toast.error('Failed to auto-save');
            // Revert state on failure
            setPermissions(prev => ({ ...prev, [roleId]: rolePerms }));
        } finally {
            setSaving(false);
        }
    };

    const handleSave = async (roleId) => {
        try {
            setSaving(roleId);
            const res = await fetch('/api/admin/permissions', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    role: roleId,
                    allowedModules: permissions[roleId] || []
                })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to update");
            }
            
            toast.success('Permissions updated successfully!');
        } catch (error) {
            console.error(error);
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-[calc(100vh-100px)] items-center justify-center">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            </div>
        );
    }

    if (user?.role !== 'org_admin') {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-6">
                    <ShieldAlert className="w-10 h-10" />
                </div>
                <h1 className="text-2xl font-black text-slate-800 mb-2">Access Denied</h1>
                <p className="text-slate-500">Only Organization Admins can modify role permissions.</p>
            </div>
        );
    }

    // Group modules by category
    const modulesByCategory = AVAILABLE_MODULES.reduce((acc, mod) => {
        if (!acc[mod.category]) acc[mod.category] = [];
        acc[mod.category].push(mod);
        return acc;
    }, {});

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-slate-800">Role Permissions</h1>
                    <p className="text-sm text-slate-500 mt-1">Configure which modules each role can access across the organization.</p>
                </div>
            </div>

            <Card className="overflow-hidden border-slate-200 shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr>
                                <th className="p-4 bg-slate-50 border-b border-r border-slate-200 font-bold text-sm text-slate-700 w-1/4">
                                    Module / Feature
                                </th>
                                {ROLES.map(r => (
                                    <th key={r.id} className="p-4 bg-slate-50 border-b border-r border-slate-200 text-center last:border-r-0">
                                        <div className="flex flex-col items-center gap-2">
                                            <span className={`${r.color} px-3 py-1 rounded-full text-xs font-bold`}>
                                                {r.label}
                                            </span>

                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {Object.entries(modulesByCategory).map(([category, modules]) => (
                                <React.Fragment key={category}>
                                    <tr>
                                        <td colSpan={ROLES.length + 1} className="px-4 py-2 bg-slate-100/50 text-xs font-black text-slate-500 uppercase tracking-wider border-b border-slate-200">
                                            {category}
                                        </td>
                                    </tr>
                                    {modules.map((mod) => (
                                        <tr key={mod.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="p-4 border-b border-r border-slate-200 text-sm font-semibold text-slate-700">
                                                {mod.label}
                                            </td>
                                            {ROLES.map(r => {
                                                const rolePerms = permissions[r.id] || [];
                                                const hasAccess = rolePerms.includes(mod.id);
                                                
                                                // Prevent org_admin from locking themselves out of Settings
                                                const isDisabled = r.id === 'org_admin' && mod.id === 'Settings';
                                                
                                                return (
                                                    <td key={r.id} className="p-4 border-b border-r border-slate-200 text-center last:border-r-0">
                                                        <button
                                                            onClick={() => togglePermission(r.id, mod.id)}
                                                            disabled={isDisabled}
                                                            className={`w-10 h-10 rounded-xl inline-flex items-center justify-center transition-all duration-200 ${hasAccess ? 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'} ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                        >
                                                            {hasAccess ? <Check className="w-5 h-5" strokeWidth={3} /> : <X className="w-4 h-4" strokeWidth={2} />}
                                                        </button>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}