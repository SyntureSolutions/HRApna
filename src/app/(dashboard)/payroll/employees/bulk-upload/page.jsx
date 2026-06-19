"use client";

import { useState, useRef, useCallback } from "react";
import * as XLSX from "xlsx";
import {
  Upload, FileSpreadsheet, Plus, Trash2, Download, Send,
  CheckCircle, XCircle, AlertCircle, User, X, Loader2, ArrowLeft
} from "lucide-react";
import Link from "next/link";

const REQUIRED_FIELDS = ["employeeId", "firstName", "lastName", "email", "phone", "department", "designation", "dateOfJoining"];
const ALL_FIELDS = [
  ...REQUIRED_FIELDS, "gender", "branch", "shift", "bankName", "accountNumber", "ifscCode", "reportingManagerEmail", "employeeType"
];

const EMPTY_ROW = () => ({
  employeeId: "", firstName: "", lastName: "", email: "", phone: "",
  gender: "Male", dateOfJoining: "", branch: "", department: "",
  designation: "", shift: "", bankName: "", accountNumber: "", ifscCode: "",
  reportingManagerEmail: "", employeeType: "Full-Time",
});

export default function BulkUploadPage() {
  const [rows, setRows] = useState([EMPTY_ROW()]);
  const [mode, setMode] = useState("manual"); // "manual" | "csv"
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null); // upload result
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  // ── Parse CSV/Excel ───────────────────────────────────────────────────────
  const parseFile = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws, { defval: "" });
        if (!data.length) return alert("No data found in file.");

        // Normalize headers
        const normalized = data.map((row) => {
          const norm = {};
          Object.keys(row).forEach((k) => {
            const key = k.trim().replace(/\s+/g, "").toLowerCase();
            norm[key] = row[k];
          });
          return {
            employeeId: norm.employeecode || norm.employeeid || norm.empid || "",
            firstName: norm.firstname || norm.first_name || "",
            lastName: norm.lastname || norm.last_name || "",
            email: norm.email || "",
            phone: norm.phone || norm.mobile || norm.mobilenumber || "",
            gender: norm.gender || "Male",
            dateOfJoining: norm.dateofjoining || norm.doj || norm.joiningdate || "",
            branch: norm.branch || norm.worklocation || norm.location || "",
            department: norm.department || norm.dept || "",
            designation: norm.designation || norm.position || "",
            shift: norm.shift || "",
            bankName: norm.bankname || "",
            accountNumber: norm.accountnumber || norm.accno || "",
            ifscCode: norm.ifsccode || norm.ifsc || "",
            reportingManagerEmail: norm.reportingmanageremail || norm.manageremail || "",
            employeeType: norm.employeetype || norm.type || "Full-Time",
          };
        });

        setRows(normalized);
        setFileName(file.name);
        setMode("csv");
      } catch {
        alert("Failed to parse file. Please use the provided Excel template.");
      }
    };
    reader.readAsBinaryString(file);
  }, []);

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer?.files?.[0] || e.target?.files?.[0];
    if (file) parseFile(file);
  };

  // ── Download template ─────────────────────────────────────────────────────
  const downloadTemplate = () => {
    const templateData = [
      {
        "Employee Code": "EMP001",
        "First Name": "Amit",
        "Last Name": "Sharma",
        "Email": "amit@company.com",
        "Mobile": "9876543210",
        "Gender": "Male",
        "Joining Date": "2026-01-01",
        "Branch": "Pune",
        "Department": "IT",
        "Designation": "Developer",
        "Shift": "General",
        "Bank Name": "SBI",
        "Account Number": "1234567890",
        "IFSC Code": "SBIN0001234",
        "Reporting Manager Email": "manager@company.com"
      }
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employees");
    XLSX.writeFile(wb, "HRMS_Bulk_Employee_Template.xlsx");
  };

  // ── Manual row editing ────────────────────────────────────────────────────
  const updateRow = (idx, field, value) => {
    setRows((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  const addRow = () => setRows((prev) => [...prev, EMPTY_ROW()]);
  const removeRow = (idx) => setRows((prev) => prev.filter((_, i) => i !== idx));

  // ── Validate rows ─────────────────────────────────────────────────────────
  const validateRows = () => {
    const errors = [];
    rows.forEach((row, idx) => {
      REQUIRED_FIELDS.forEach((f) => {
        if (!row[f]?.toString().trim()) {
          errors.push(`Row ${idx + 1}: "${f}" is required.`);
        }
      });
      if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
        errors.push(`Row ${idx + 1}: Invalid email format.`);
      }
    });
    return errors;
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    const errors = validateRows();
    if (errors.length) {
      alert("Please fix these errors:\n\n" + errors.slice(0, 5).join("\n") + (errors.length > 5 ? `\n...and ${errors.length - 5} more` : ""));
      return;
    }

    setUploading(true);
    setResult(null);
    try {
      const res = await fetch("/api/hr/bulk-upload-employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employees: rows }),
      });
      const data = await res.json();
      setResult({ ok: res.ok, ...data });
      if (res.ok) {
        setRows([EMPTY_ROW()]);
        setFileName("");
        setMode("manual");
      }
    } catch {
      setResult({ ok: false, message: "Network error. Please try again." });
    }
    setUploading(false);
  };

  return (
    <div className="p-6 max-w-[100vw] overflow-x-hidden mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/payroll/employees" className="w-9 h-9 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-xl transition">
            <ArrowLeft className="w-4 h-4 text-slate-600" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Bulk Employee Upload</h1>
            <p className="text-slate-500 text-sm">Upload multiple employees via CSV/Excel or add them manually</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={downloadTemplate}
            className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-4 py-2 rounded-xl text-sm font-medium transition shadow-sm"
          >
            <Download className="w-4 h-4" />
            Download Template
          </button>
          <Link
            href="/payroll/employees/new"
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition shadow-sm shadow-indigo-200"
          >
            <Plus className="w-4 h-4" />
            Add Single Employee
          </Link>
        </div>
      </div>

      {/* Result Banner */}
      {result && (
        <div className={`rounded-2xl border p-5 ${result.ok ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>
          <div className="flex items-start gap-3">
            {result.ok ? <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />}
            <div className="flex-1 min-w-0">
              <p className={`font-semibold ${result.ok ? "text-emerald-800" : "text-red-700"}`}>{result.message}</p>
              {result.ok && (
                <div className="flex gap-4 mt-2 text-sm text-emerald-700">
                  <span>✅ Created: {result.created}</span>
                  <span>⏭ Skipped: {result.skipped}</span>
                  {result.errors?.length > 0 && <span>❌ Errors: {result.errors.length}</span>}
                </div>
              )}
              {result.errors?.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm text-red-700 max-h-32 overflow-y-auto">
                  {result.errors.map((e, i) => (
                    <li key={i}>• {e.email}: {e.reason}</li>
                  ))}
                </ul>
              )}
            </div>
            <button onClick={() => setResult(null)} className="text-slate-400 hover:text-slate-600 transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Upload Zone */}
      <div
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          dragOver ? "border-indigo-400 bg-indigo-50" : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleFileDrop}
        onClick={() => fileRef.current?.click()}
      >
        <FileSpreadsheet className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
        <p className="text-slate-700 font-semibold mb-1">
          {fileName ? `📄 ${fileName}` : "Drop your Excel/CSV file here"}
        </p>
        <p className="text-slate-400 text-sm">or click to browse — supports .xlsx, .xls, .csv</p>
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => { if (e.target.files?.[0]) parseFile(e.target.files[0]); }}
        />
      </div>

      {/* Data Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">
            Employee Records <span className="text-slate-400 font-normal text-sm">({rows.length} {rows.length === 1 ? "entry" : "entries"})</span>
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setRows([EMPTY_ROW()]); setFileName(""); setMode("manual"); }}
              className="text-sm text-slate-500 hover:text-red-500 transition px-3 py-1.5 rounded-lg hover:bg-red-50"
            >
              Clear All
            </button>
            <button
              onClick={addRow}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm px-3 py-1.5 rounded-lg transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add Row
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider">
                <th className="text-left px-4 py-3 w-8">#</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Emp Code*</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">First Name*</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Last Name*</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Email*</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Phone*</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Gender</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Joining Date*</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Branch</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Department*</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Designation*</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Shift</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Bank Name</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Account #</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">IFSC</th>
                <th className="text-left px-4 py-3 whitespace-nowrap">Manager Email</th>
                <th className="px-4 py-3 w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-2 text-slate-400 text-xs">{idx + 1}</td>
                  {[
                    "employeeId", "firstName", "lastName", "email", "phone", "gender", 
                    "dateOfJoining", "branch", "department", "designation", "shift", 
                    "bankName", "accountNumber", "ifscCode", "reportingManagerEmail"
                  ].map((field) => (
                    <td key={field} className="px-2 py-2">
                      <input
                        type={field === "dateOfJoining" ? "date" : field === "email" ? "email" : "text"}
                        value={row[field]}
                        onChange={(e) => updateRow(idx, field, e.target.value)}
                        className="w-full min-w-[120px] bg-white border border-slate-200 text-slate-800 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-indigo-400 transition"
                      />
                    </td>
                  ))}
                  <td className="px-2 py-2">
                    <button
                      onClick={() => removeRow(idx)}
                      disabled={rows.length === 1}
                      className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Submit */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
          <p className="text-slate-500 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            Employees will receive login credentials via email and be marked as Active.
          </p>
          <button
            onClick={handleSubmit}
            disabled={uploading || rows.every((r) => !r.email)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition shadow-md shadow-indigo-200"
          >
            {uploading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
            ) : (
              <><Send className="w-4 h-4" /> Upload & Send Invites ({rows.length})</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
