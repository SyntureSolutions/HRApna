"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, CheckCircle2, Clock, AlertCircle, FileText, 
  Briefcase, DollarSign, Laptop, Mail, Download, UserMinus 
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/context/SessionContext";
import Link from "next/link";

const PIPELINE_STAGES = [
    { id: 1, name: "Resignation Approval", icon: UserMinus },
    { id: 2, name: "Asset & Loan Clearance", icon: Laptop },
    { id: 3, name: "F&F Settlement", icon: DollarSign },
    { id: 4, name: "Exit Documents", icon: FileText }
];

export default function FnfPipelineDashboard() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useSession();
    
    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    
    // UI State for Clearance (In a real app, this would be saved to DB)
    const [clearance, setClearance] = useState({
        laptop: false,
        idCard: false,
        loans: false
    });

    useEffect(() => {
        if (id) fetchRequest();
    }, [id]);

    const fetchRequest = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/exit/${id}`);
            if (res.ok) {
                const data = await res.json();
                setRequest(data);
                // Pre-fill clearance if F&F is already done
                if (data.status === 'Completed' || data.fnfProcessed) {
                    setClearance({ laptop: true, idCard: true, loans: true });
                }
            } else {
                toast.error("Failed to load request");
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleClearanceToggle = (item) => {
        // Prevent employee from editing clearance
        if (user?.role === 'employee') return;
        
        setClearance(prev => ({
            ...prev,
            [item]: !prev[item]
        }));
        toast.success(`Clearance status updated for ${item}`);
    };

    const processFnF = async () => {
        setProcessing(true);
        // Simulate API call to process F&F
        setTimeout(async () => {
            try {
                // In reality, this would hit a PUT /api/exit/${id}/fnf endpoint
                const res = await fetch(`/api/exit/${id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        outcome: 'ManagerApprove', // Marking as complete/approved
                        approvedBy: user?._id || user?.id,
                        comments: "F&F Processed and Cleared",
                        fnfProcessed: true,
                        status: "Completed"
                    })
                });
                
                if (res.ok) {
                    toast.success("F&F Settlement Processed! Documents generated.");
                    fetchRequest(); // Reload real data
                } else {
                    toast.error("Failed to process F&F");
                }
            } catch (err) {
                console.error(err);
            } finally {
                setProcessing(false);
            }
        }, 1500);
    };

    const generateDocument = (docType) => {
        toast.success(`${docType} generated successfully! Downloading...`);
        // Provide a dummy text file as download
        const element = document.createElement("a");
        const file = new Blob([`This is an auto-generated ${docType} for ${request?.employee?.personalDetails?.firstName}`], {type: 'text/plain'});
        element.href = URL.createObjectURL(file);
        element.download = `${docType.replace(" ", "_")}.txt`;
        document.body.appendChild(element);
        element.click();
    };
    
    // Determine current stage based on real DB status
    let currentStage = 1; // Pending
    if (['Approved', 'HR_Approved', 'Manager_Approved', 'Notice Period'].includes(request?.status)) currentStage = 2; // Approved, moving to clearance
    if (request?.status === 'Completed' || request?.fnfProcessed) currentStage = 4; // F&F done
    else if (clearance.laptop && clearance.idCard && clearance.loans && currentStage >= 2) currentStage = 3; // Ready for F&F
    
    // Calculate F&F based on actual employee basic salary
    const basicSalary = request?.employee?.payslipStructure?.basicSalary || 0;
    const leaveEncashment = (basicSalary / 30) * (request?.employee?.leaveQuotas?.Earned || 0);
    const totalPayable = basicSalary + leaveEncashment;

    if (loading) return <div className="p-8 text-center text-slate-500">Loading Exit Request...</div>;
    if (!request) return <div className="p-8 text-center text-rose-500">Request not found.</div>;

    const empName = `${request.employee?.personalDetails?.firstName || ''} ${request.employee?.personalDetails?.lastName || ''}`;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/exit" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <ArrowLeft size={20} className="text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Exit & F&F Settlement</h1>
                        <p className="text-slate-500">Managing offboarding for {empName}</p>
                    </div>
                </div>
                <div className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 ${
                    currentStage === 4 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                    <Clock size={16} />
                    {currentStage === 4 ? 'Settlement Completed' : 'Pending Processing'}
                </div>
            </div>

            {/* Pipeline Stepper */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between relative">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 -z-10 rounded-full"></div>
                    <div 
                        className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-600 -z-10 rounded-full transition-all duration-500"
                        style={{ width: `${((currentStage - 1) / (PIPELINE_STAGES.length - 1)) * 100}%` }}
                    ></div>
                    
                    {PIPELINE_STAGES.map((stage) => {
                        const isCompleted = currentStage > stage.id;
                        const isCurrent = currentStage === stage.id;
                        const Icon = stage.icon;
                        
                        return (
                            <div key={stage.id} className="flex flex-col items-center gap-2 bg-white px-2">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center border-4 transition-colors ${
                                    isCompleted ? 'bg-indigo-600 border-indigo-100 text-white' :
                                    isCurrent ? 'bg-white border-indigo-600 text-indigo-600' :
                                    'bg-white border-slate-200 text-slate-400'
                                }`}>
                                    {isCompleted ? <CheckCircle2 size={24} /> : <Icon size={20} />}
                                </div>
                                <span className={`text-sm font-medium ${isCurrent ? 'text-indigo-900' : 'text-slate-500'}`}>
                                    {stage.name}
                                </span>
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Sidebar - Employee Info */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Resignation Details</h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-slate-500">Employee</p>
                                <p className="font-semibold text-slate-900">{empName}</p>
                                <p className="text-xs text-slate-500">{request.employee?.jobDetails?.designation || 'Employee'} • {request.employee?.jobDetails?.department || 'N/A'}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-slate-500">Resigned On</p>
                                    <p className="font-medium text-slate-900">{new Date(request.resignationDate).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500">Notice LWD</p>
                                    <p className="font-medium text-indigo-600">{new Date(request.lastWorkingDate).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div className="pt-4 border-t border-slate-100">
                                <p className="text-sm text-slate-500 mb-1">Reason for leaving</p>
                                <p className="text-sm font-medium text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    "{request.reason}"
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Content Area - Dynamic Stages */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* Stage 1: Waiting for Approval */}
                    {currentStage === 1 && (
                        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-sm">
                            <UserMinus size={48} className="mx-auto text-amber-400 mb-4" />
                            <h2 className="text-xl font-bold text-slate-900 mb-2">Resignation Pending Approval</h2>
                            <p className="text-slate-500 mb-6">HR or Management must approve this resignation before clearance can begin.</p>
                            {user?.role !== 'employee' && (
                                <button 
                                    onClick={async () => {
                                        await fetch(`/api/exit/${id}`, {
                                            method: "PUT",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({ outcome: 'HRApprove', approvedBy: user?._id || user?.id, status: 'HR_Approved' })
                                        });
                                        fetchRequest();
                                    }}
                                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
                                >
                                    Approve Resignation
                                </button>
                            )}
                        </div>
                    )}
                    
                    {/* Stage 2 & 3: Clearance (Only show if approved) */}
                    {(currentStage >= 2 && currentStage < 4) && (
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                                <Laptop size={20} className="text-slate-400" />
                                Asset & Loan Recovery Clearance
                            </h3>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className={`p-4 rounded-xl border ${clearance.laptop ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} flex items-center justify-between`}>
                                    <div>
                                        <p className="font-semibold text-slate-900">IT Assets (Laptop)</p>
                                        <p className={`text-xs ${clearance.laptop ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {clearance.laptop ? 'Recovered' : 'Pending Recovery'}
                                        </p>
                                    </div>
                                    <button onClick={() => handleClearanceToggle('laptop')} className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50">
                                        {clearance.laptop ? <CheckCircle2 size={20} className="text-emerald-600" /> : <AlertCircle size={20} className="text-rose-500" />}
                                    </button>
                                </div>
                                
                                <div className={`p-4 rounded-xl border ${clearance.idCard ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} flex items-center justify-between`}>
                                    <div>
                                        <p className="font-semibold text-slate-900">ID Card & Keys</p>
                                        <p className={`text-xs ${clearance.idCard ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {clearance.idCard ? 'Recovered' : 'Pending Recovery'}
                                        </p>
                                    </div>
                                    <button onClick={() => handleClearanceToggle('idCard')} className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50">
                                        {clearance.idCard ? <CheckCircle2 size={20} className="text-emerald-600" /> : <AlertCircle size={20} className="text-rose-500" />}
                                    </button>
                                </div>

                                <div className={`p-4 rounded-xl border ${clearance.loans ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} flex items-center justify-between`}>
                                    <div>
                                        <p className="font-semibold text-slate-900">Finance & Loans</p>
                                        <p className={`text-xs ${clearance.loans ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {clearance.loans ? 'Cleared' : 'Pending Dues'}
                                        </p>
                                    </div>
                                    <button onClick={() => handleClearanceToggle('loans')} className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50">
                                        {clearance.loans ? <CheckCircle2 size={20} className="text-emerald-600" /> : <AlertCircle size={20} className="text-rose-500" />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Stage 3: F&F Settlement Engine */}
                    {(currentStage === 3) && user?.role !== 'employee' && (
                        <div className="bg-indigo-950 p-8 rounded-2xl shadow-lg relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600 opacity-20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                            
                            <h3 className="text-2xl font-bold text-white mb-6">F&F Calculation Engine</h3>
                            
                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div className="bg-indigo-900/50 p-4 rounded-xl border border-indigo-800">
                                    <p className="text-indigo-300 text-sm mb-1">Unpaid Salary (Pro-rata)</p>
                                    <p className="text-xl font-bold text-white">₹{Math.round(basicSalary).toLocaleString()}</p>
                                </div>
                                <div className="bg-indigo-900/50 p-4 rounded-xl border border-indigo-800">
                                    <p className="text-indigo-300 text-sm mb-1">Leave Encashment (Earned Leaves)</p>
                                    <p className="text-xl font-bold text-emerald-400">+ ₹{Math.round(leaveEncashment).toLocaleString()}</p>
                                </div>
                                <div className="bg-indigo-900/50 p-4 rounded-xl border border-indigo-800">
                                    <p className="text-indigo-300 text-sm mb-1">Pending Loan Deductions</p>
                                    <p className="text-xl font-bold text-rose-400">- ₹0</p>
                                </div>
                                <div className="bg-indigo-900/50 p-4 rounded-xl border border-indigo-800">
                                    <p className="text-indigo-300 text-sm mb-1">Asset Damages</p>
                                    <p className="text-xl font-bold text-rose-400">- ₹0</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-6 border-t border-indigo-800">
                                <div>
                                    <p className="text-indigo-200 text-sm">Net Full & Final Payable</p>
                                    <p className="text-4xl font-black text-white">₹{Math.round(totalPayable).toLocaleString()}</p>
                                </div>
                                <button 
                                    onClick={processFnF}
                                    disabled={processing}
                                    className="px-6 py-3 rounded-xl font-bold shadow-lg transition-all bg-emerald-500 hover:bg-emerald-400 text-white shadow-emerald-500/20"
                                >
                                    {processing ? 'Processing...' : 'Process F&F Settlement'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Stage 4: Documents */}
                    {(currentStage === 4) && (
                        <div className="bg-white p-8 rounded-2xl border border-emerald-200 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-5">
                                <CheckCircle2 size={120} />
                            </div>
                            
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                                    <CheckCircle2 size={24} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-slate-900">Settlement Complete</h3>
                                    <p className="text-slate-500">F&F has been processed and documents are ready.</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 border border-slate-200 rounded-xl hover:border-indigo-300 transition-colors flex flex-col gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
                                            <FileText size={20} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900">Relieving Letter</p>
                                            <p className="text-xs text-slate-500">Official release document</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 mt-auto">
                                        <button onClick={() => generateDocument('Relieving Letter')} className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors flex justify-center items-center gap-2">
                                            <Download size={16} /> Download
                                        </button>
                                    </div>
                                </div>

                                <div className="p-4 border border-slate-200 rounded-xl hover:border-indigo-300 transition-colors flex flex-col gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
                                            <Briefcase size={20} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900">Experience Letter</p>
                                            <p className="text-xs text-slate-500">Tenure and conduct certificate</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 mt-auto">
                                        <button onClick={() => generateDocument('Experience Letter')} className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors flex justify-center items-center gap-2">
                                            <Download size={16} /> Download
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}