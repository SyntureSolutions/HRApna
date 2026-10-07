const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/exit/[id]/page.jsx';

const content = `"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, CheckCircle2, Clock, AlertCircle, FileText, 
  Briefcase, DollarSign, Laptop, Mail, Download, UserMinus 
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/context/SessionContext";
import Link from "next/link";

// Mock Data for the Pipeline Demo (since we are upgrading the UI)
const mockExitData = {
    employeeName: "Abhijit Gaikwad",
    designation: "HR Manager",
    department: "Human Resources",
    resignationDate: "2026-09-25",
    requestedLWD: "2026-10-25",
    reason: "Better Career Opportunity",
    currentStage: 3, // 1: Approval, 2: Clearance, 3: F&F, 4: Documents
    clearance: {
        laptop: true,
        idCard: false,
        loans: true,
        noticePeriodServed: true
    },
    fnfDetails: {
        basicSalary: 25000,
        leaveEncashment: 4500,
        bonus: 0,
        loanRecovery: 0,
        assetDamage: 0,
        totalPayable: 29500
    }
};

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
    
    // In a real app, we fetch from API. Using mock for the stunning UI upgrade.
    const [data, setData] = useState(mockExitData);
    const [activeTab, setActiveTab] = useState(3);
    const [processing, setProcessing] = useState(false);

    const handleClearanceToggle = (item) => {
        setData(prev => ({
            ...prev,
            clearance: {
                ...prev.clearance,
                [item]: !prev.clearance[item]
            }
        }));
        toast.success(`Clearance status updated for ${item}`);
    };

    const processFnF = () => {
        setProcessing(true);
        setTimeout(() => {
            setProcessing(false);
            setData(prev => ({ ...prev, currentStage: 4 }));
            setActiveTab(4);
            toast.success("F&F Settlement Processed! Documents generated.");
        }, 1500);
    };

    const generateDocument = (docType) => {
        toast.success(`${docType} generated successfully! Downloading...`);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/exit" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <ArrowLeft size={20} className="text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Exit & F&F Settlement Pipeline</h1>
                        <p className="text-slate-500">Managing offboarding for {data.employeeName}</p>
                    </div>
                </div>
                <div className="bg-amber-100 text-amber-700 px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2">
                    <Clock size={16} />
                    Pending F&F Processing
                </div>
            </div>

            {/* Pipeline Stepper */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between relative">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 -z-10 rounded-full"></div>
                    <div 
                        className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-600 -z-10 rounded-full transition-all duration-500"
                        style={{ width: \`\${((data.currentStage - 1) / (PIPELINE_STAGES.length - 1)) * 100}%\` }}
                    ></div>
                    
                    {PIPELINE_STAGES.map((stage) => {
                        const isCompleted = data.currentStage > stage.id;
                        const isCurrent = data.currentStage === stage.id;
                        const Icon = stage.icon;
                        
                        return (
                            <div key={stage.id} className="flex flex-col items-center gap-2 bg-white px-2">
                                <div className={\`w-12 h-12 rounded-full flex items-center justify-center border-4 transition-colors \${
                                    isCompleted ? 'bg-indigo-600 border-indigo-100 text-white' :
                                    isCurrent ? 'bg-white border-indigo-600 text-indigo-600' :
                                    'bg-white border-slate-200 text-slate-400'
                                }\`}>
                                    {isCompleted ? <CheckCircle2 size={24} /> : <Icon size={20} />}
                                </div>
                                <span className={\`text-sm font-medium \${isCurrent ? 'text-indigo-900' : 'text-slate-500'}\`}>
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
                                <p className="font-semibold text-slate-900">{data.employeeName}</p>
                                <p className="text-xs text-slate-500">{data.designation} • {data.department}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-slate-500">Resigned On</p>
                                    <p className="font-medium text-slate-900">{data.resignationDate}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500">Notice LWD</p>
                                    <p className="font-medium text-indigo-600">{data.requestedLWD}</p>
                                </div>
                            </div>
                            <div className="pt-4 border-t border-slate-100">
                                <p className="text-sm text-slate-500 mb-1">Reason for leaving</p>
                                <p className="text-sm font-medium text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    "{data.reason}"
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Exit Interview</h3>
                        <button className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium rounded-xl border border-slate-200 transition-colors">
                            Schedule Interview
                        </button>
                    </div>
                </div>

                {/* Right Content Area - Dynamic Stages */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* Stage 2: Clearance (Only show if active or completed) */}
                    {(data.currentStage >= 2) && (
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                                <Laptop size={20} className="text-slate-400" />
                                Asset & Loan Recovery Clearance
                            </h3>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {/* Clearance Item */}
                                <div className={\`p-4 rounded-xl border \${data.clearance.laptop ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} flex items-center justify-between\`}>
                                    <div>
                                        <p className="font-semibold text-slate-900">IT Assets (Laptop)</p>
                                        <p className={\`text-xs \${data.clearance.laptop ? 'text-emerald-600' : 'text-rose-600'}\`}>
                                            {data.clearance.laptop ? 'Recovered' : 'Pending Recovery'}
                                        </p>
                                    </div>
                                    <button onClick={() => handleClearanceToggle('laptop')} className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50">
                                        {data.clearance.laptop ? <CheckCircle2 size={20} className="text-emerald-600" /> : <AlertCircle size={20} className="text-rose-500" />}
                                    </button>
                                </div>
                                
                                {/* Clearance Item */}
                                <div className={\`p-4 rounded-xl border \${data.clearance.idCard ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} flex items-center justify-between\`}>
                                    <div>
                                        <p className="font-semibold text-slate-900">ID Card & Keys</p>
                                        <p className={\`text-xs \${data.clearance.idCard ? 'text-emerald-600' : 'text-rose-600'}\`}>
                                            {data.clearance.idCard ? 'Recovered' : 'Pending Recovery'}
                                        </p>
                                    </div>
                                    <button onClick={() => handleClearanceToggle('idCard')} className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50">
                                        {data.clearance.idCard ? <CheckCircle2 size={20} className="text-emerald-600" /> : <AlertCircle size={20} className="text-rose-500" />}
                                    </button>
                                </div>

                                {/* Clearance Item */}
                                <div className={\`p-4 rounded-xl border \${data.clearance.loans ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} flex items-center justify-between\`}>
                                    <div>
                                        <p className="font-semibold text-slate-900">Finance & Loans</p>
                                        <p className={\`text-xs \${data.clearance.loans ? 'text-emerald-600' : 'text-rose-600'}\`}>
                                            {data.clearance.loans ? 'Cleared' : 'Pending Dues'}
                                        </p>
                                    </div>
                                    <button onClick={() => handleClearanceToggle('loans')} className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50">
                                        {data.clearance.loans ? <CheckCircle2 size={20} className="text-emerald-600" /> : <AlertCircle size={20} className="text-rose-500" />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Stage 3: F&F Settlement Engine */}
                    {(data.currentStage === 3) && (
                        <div className="bg-indigo-950 p-8 rounded-2xl shadow-lg relative overflow-hidden">
                            {/* Decorative background */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600 opacity-20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                            
                            <h3 className="text-2xl font-bold text-white mb-6">F&F Calculation Engine</h3>
                            
                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div className="bg-indigo-900/50 p-4 rounded-xl border border-indigo-800">
                                    <p className="text-indigo-300 text-sm mb-1">Unpaid Salary (Pro-rata)</p>
                                    <p className="text-xl font-bold text-white">₹{data.fnfDetails.basicSalary.toLocaleString()}</p>
                                </div>
                                <div className="bg-indigo-900/50 p-4 rounded-xl border border-indigo-800">
                                    <p className="text-indigo-300 text-sm mb-1">Leave Encashment (Earned Leaves)</p>
                                    <p className="text-xl font-bold text-emerald-400">+ ₹{data.fnfDetails.leaveEncashment.toLocaleString()}</p>
                                </div>
                                <div className="bg-indigo-900/50 p-4 rounded-xl border border-indigo-800">
                                    <p className="text-indigo-300 text-sm mb-1">Pending Loan Deductions</p>
                                    <p className="text-xl font-bold text-rose-400">- ₹{data.fnfDetails.loanRecovery.toLocaleString()}</p>
                                </div>
                                <div className="bg-indigo-900/50 p-4 rounded-xl border border-indigo-800">
                                    <p className="text-indigo-300 text-sm mb-1">Asset Damages</p>
                                    <p className="text-xl font-bold text-rose-400">- ₹{data.fnfDetails.assetDamage.toLocaleString()}</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-6 border-t border-indigo-800">
                                <div>
                                    <p className="text-indigo-200 text-sm">Net Full & Final Payable</p>
                                    <p className="text-4xl font-black text-white">₹{data.fnfDetails.totalPayable.toLocaleString()}</p>
                                </div>
                                <button 
                                    onClick={processFnF}
                                    disabled={processing || !data.clearance.laptop || !data.clearance.loans || !data.clearance.idCard}
                                    className={\`px-6 py-3 rounded-xl font-bold shadow-lg transition-all \${
                                        (!data.clearance.laptop || !data.clearance.loans || !data.clearance.idCard) 
                                        ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
                                        : 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-emerald-500/20'
                                    }\`}
                                >
                                    {processing ? 'Processing...' : 'Process F&F Settlement'}
                                </button>
                            </div>
                            
                            {(!data.clearance.laptop || !data.clearance.loans || !data.clearance.idCard) && (
                                <p className="text-rose-400 text-sm mt-4 flex items-center gap-2">
                                    <AlertCircle size={16} />
                                    Cannot process F&F until all Asset & Loan Clearances are completed above.
                                </p>
                            )}
                        </div>
                    )}

                    {/* Stage 4: Documents */}
                    {(data.currentStage === 4) && (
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
                                        <button className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors">
                                            <Mail size={16} />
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
                                        <button className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors">
                                            <Mail size={16} />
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
`;

fs.writeFileSync(filePath, content, 'utf8');
console.log("Created stunning Exit & F&F Settlement Pipeline UI");