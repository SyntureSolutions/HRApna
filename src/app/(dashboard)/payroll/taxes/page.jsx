"use client";

import React, { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle, Search, Download, AlertCircle, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TaxCompliancePage() {
    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [selectedFY, setSelectedFY] = useState('2024-25');
    const [partA, setPartA] = useState(null);
    const [partB, setPartB] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [documents, setDocuments] = useState([]);
    const [loadingDocs, setLoadingDocs] = useState(false);

    useEffect(() => {
        // Fetch employees
        fetch('/api/payroll/employees?limit=1000')
            .then(res => res.json())
            .then(data => {
                if (data.employees) setEmployees(data.employees);
            })
            .catch(err => console.error(err));
    }, []);

    useEffect(() => {
        // Fetch existing tax documents whenever employee/FY changes
        if (selectedEmployee) {
            setLoadingDocs(true);
            fetch(`/api/payroll/taxes/documents?employeeId=${selectedEmployee}&financialYear=${selectedFY}`)
                .then(res => res.json())
                .then(data => {
                    if (data.success) setDocuments(data.documents || []);
                })
                .catch(err => console.error(err))
                .finally(() => setLoadingDocs(false));
        } else {
            setDocuments([]);
        }
    }, [selectedEmployee, selectedFY]);

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!selectedEmployee || !selectedFY || (!partA && !partB)) {
            toast.error("Please select an employee, financial year, and at least one file.");
            return;
        }

        const formData = new FormData();
        if (partA) formData.append('partA', partA);
        if (partB) formData.append('partB', partB);
        formData.append('employeeId', selectedEmployee);
        formData.append('financialYear', selectedFY);

        try {
            setUploading(true);
            const res = await fetch('/api/payroll/taxes/documents', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            
            if (data.success) {
                toast.success("Form 16 uploaded successfully!");
                setPartA(null);
                setPartB(null);
                // Refresh list
                setDocuments([data.document, ...documents.filter(d => d._id !== data.document._id)]);
                
                // reset file inputs visually
                const fileInputA = document.getElementById('form16-partA');
                if(fileInputA) fileInputA.value = '';
                const fileInputB = document.getElementById('form16-partB');
                if(fileInputB) fileInputB.value = '';
            } else {
                toast.error(data.error || "Upload failed");
            }
        } catch (error) {
            console.error(error);
            toast.error("Upload failed");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="p-8 space-y-8 max-w-6xl mx-auto">
            <div>
                <h1 className="text-3xl font-black text-slate-900">Tax Compliance & Form 16</h1>
                <p className="text-slate-500 mt-2">Upload and manage official TRACES Form 16 documents for employees.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Upload Form */}
                <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm h-fit">
                    <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <Upload className="w-5 h-5 text-indigo-600" />
                        Upload Form 16
                    </h2>

                    <form onSubmit={handleUpload} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase">Select Employee</label>
                            <select 
                                value={selectedEmployee} 
                                onChange={(e) => setSelectedEmployee(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            >
                                <option value="">-- Choose Employee --</option>
                                {employees.map(emp => (
                                    <option key={emp._id} value={emp._id}>
                                        {emp.personalDetails?.firstName} {emp.personalDetails?.lastName} ({emp.jobDetails?.employeeId})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase">Financial Year</label>
                            <select 
                                value={selectedFY} 
                                onChange={(e) => setSelectedFY(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            >
                                <option value="2024-25">2024-25</option>
                                <option value="2025-26">2025-26</option>
                                <option value="2026-27">2026-27</option>
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase">Form 16 (Part A or Merged)</label>
                            <input 
                                id="form16-partA"
                                type="file" 
                                accept=".pdf"
                                onChange={(e) => setPartA(e.target.files[0])}
                                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase">Form 16 Part B (Optional Merge)</label>
                            <input 
                                id="form16-partB"
                                type="file" 
                                accept=".pdf"
                                onChange={(e) => setPartB(e.target.files[0])}
                                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                        </div>

                        <button 
                            type="submit" 
                            disabled={uploading || (!partA && !partB) || !selectedEmployee}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl font-bold transition-colors flex justify-center items-center gap-2"
                        >
                            {uploading ? (
                                <>Uploading...</>
                            ) : (
                                <>
                                    <Upload className="w-4 h-4" /> Upload Document
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Existing Documents */}
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-indigo-600" />
                        Uploaded Documents
                    </h2>

                    {!selectedEmployee ? (
                        <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            <Search className="w-8 h-8 mx-auto mb-3 text-slate-300" />
                            <p>Select an employee to view their tax documents.</p>
                        </div>
                    ) : loadingDocs ? (
                        <div className="text-center py-12 text-slate-400">Loading...</div>
                    ) : documents.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            <AlertCircle className="w-8 h-8 mx-auto mb-3 text-slate-300" />
                            <p>No Form 16 documents found for this FY.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {documents.map((doc, idx) => (
                                <div key={idx} className="flex items-center justify-between p-4 border border-slate-100 rounded-xl hover:border-indigo-100 hover:bg-indigo-50/30 transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                                            <FileText className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-900">{doc.fileName || 'Form 16'}</h4>
                                            <p className="text-xs text-slate-500">FY {doc.financialYear} • Uploaded {new Date(doc.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <a 
                                            href={doc.fileUrl} 
                                            target="_blank" 
                                            rel="noreferrer"
                                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                            title="View"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </a>
                                        <a 
                                            href={doc.fileUrl} 
                                            download
                                            className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                            title="Download"
                                        >
                                            <Download className="w-4 h-4" />
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
