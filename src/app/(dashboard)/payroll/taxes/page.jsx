"use client";

import React, { useState, useEffect } from "react";
import {
  Upload,
  FileText,
  CheckCircle,
  Search,
  Download,
  AlertCircle,
  Eye,
  FileSignature,
} from "lucide-react";
import toast from "react-hot-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";

export default function TaxCompliancePage() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [selectedFY, setSelectedFY] = useState("2024-25");
  const [partA, setPartA] = useState(null);
  const [partB, setPartB] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);

  // Form 24Q Export state
  const [exportQuarter, setExportQuarter] = useState("Q1");
  const [exportFY, setExportFY] = useState("2024-25");
  const [exporting24Q, setExporting24Q] = useState(false);

  // Form 16 Part B State
  const [partBEmployee, setPartBEmployee] = useState("");
  const [partBFY, setPartBFY] = useState("2024-25");
  const [generatingPartB, setGeneratingPartB] = useState(false);

  // Bulk Merge State
  const [bulkZip, setBulkZip] = useState(null);
  useEffect(() => {
    fetch("/api/payroll/employees?limit=5000")
      .then((res) => res.json())
      .then((data) => {
        if (data.employees) {
          setEmployees(data.employees);
        } else if (data.success) {
          setEmployees(data.data || []);
        } else if (Array.isArray(data)) {
          setEmployees(data);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (selectedEmployee) {
      setLoadingDocs(true);
      fetch(
        `/api/payroll/taxes/documents?employeeId=${selectedEmployee}&financialYear=${selectedFY}`,
      )
        .then((res) => res.json())
        .then((data) => {
          if (data.success) setDocuments(data.documents || []);
        })
        .finally(() => setLoadingDocs(false));
    } else {
      setDocuments([]);
    }
  }, [selectedEmployee, selectedFY]);
  const [bulkProgress, setBulkProgress] = useState(0);
  const [bulkTotal, setBulkTotal] = useState(0);
  const [bulkProcessing, setBulkProcessing] = useState(false);

  const handleExport24Q = async (e) => {
    e.preventDefault();
    try {
      setExporting24Q(true);
      const res = await fetch(
        `/api/payroll/taxes/form24q?financialYear=${exportFY}&quarter=${exportQuarter}`,
      );
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to generate export");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Form_24Q_${exportQuarter}_${exportFY}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Form 24Q Exported successfully!");
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to export Form 24Q");
    } finally {
      setExporting24Q(false);
    }
  };

  // Reusable function to draw Part B PDF
  const drawPartBPdf = (data) => {
    const doc = new jsPDF();

    // --- HEADER ---
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("FORM NO. 16", 105, 15, null, null, "center");
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("[See rule 31(1)(a)]", 105, 20, null, null, "center");
    doc.setFont("helvetica", "bold");
    doc.text("PART B (Annexure)", 105, 25, null, null, "center");
    doc.setFont("helvetica", "normal");
    doc.text(
      "Details of Salary paid and any other income and tax deducted",
      105,
      30,
      null,
      null,
      "center",
    );
    doc.line(14, 32, 196, 32);

    // --- EMPLOYER & EMPLOYEE INFO ---
    autoTable(doc, {
      startY: 35,
      theme: "grid",
      head: [
        [
          "Name and address of the Employer",
          "Name and address of the Employee",
        ],
      ],
      body: [
        [
          `${data.employer.name}
${data.employer.address}

PAN: ${data.employer.pan}
TAN: ${data.employer.tan}`,
          `${data.employee.name}
${data.employee.address}

PAN: ${data.employee.pan}
Emp ID: ${data.employee.empId}`,
        ],
      ],
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: {
        fillColor: [240, 240, 240],
        textColor: [0, 0, 0],
        fontStyle: "bold",
      },
    });

    // --- FY & AY ---
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 5,
      theme: "grid",
      head: [["Financial Year", "Assessment Year"]],
      body: [[data.financialYear, data.assessmentYear]],
      styles: { fontSize: 9, cellPadding: 2, halign: "center" },
      headStyles: {
        fillColor: [240, 240, 240],
        textColor: [0, 0, 0],
        fontStyle: "bold",
      },
    });

    // --- SALARY DETAILS (PART B) ---
    const agg = data.aggregates;
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 5,
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 10 },
        1: { cellWidth: 120 },
        2: { cellWidth: 40, halign: "right" },
      },
      body: [
        [{ content: "1.", rowSpan: 4 }, "Gross Salary", ""],
        [
          "(a) Salary as per provisions contained in sec. 17(1)",
          `Rs. ${agg.totalGrossSalary.toLocaleString()}`,
        ],
        ["(b) Value of perquisites u/s 17(2)", "Rs. 0"],
        ["(c) Profits in lieu of salary u/s 17(3)", "Rs. 0"],
        [
          "2.",
          "Less: Allowances to the extent exempt u/s 10 (e.g., HRA)",
          `Rs. 0`,
        ],
        [
          "3.",
          { content: "Balance (1 - 2)", styles: { fontStyle: "bold" } },
          {
            content: `Rs. ${agg.totalGrossSalary.toLocaleString()}`,
            styles: { fontStyle: "bold" },
          },
        ],
        [{ content: "4.", rowSpan: 3 }, "Deductions under section 16", ""],
        [
          "(a) Standard deduction u/s 16(ia)",
          `Rs. ${agg.standardDeduction.toLocaleString()}`,
        ],
        [
          "(b) Tax on employment u/s 16(iii) (Professional Tax)",
          `Rs. ${agg.totalPT.toLocaleString()}`,
        ],
        [
          "5.",
          {
            content: 'Income chargeable under the head "Salaries" (3 - 4)',
            styles: { fontStyle: "bold" },
          },
          {
            content: `Rs. ${agg.incomeChargeableUnderSalaries.toLocaleString()}`,
            styles: { fontStyle: "bold" },
          },
        ],
        ["6.", "Add: Any other income reported by the employee", "Rs. 0"],
        [
          "7.",
          {
            content: "Gross Total Income (5 + 6)",
            styles: { fontStyle: "bold" },
          },
          {
            content: `Rs. ${agg.incomeChargeableUnderSalaries.toLocaleString()}`,
            styles: { fontStyle: "bold" },
          },
        ],
        [{ content: "8.", rowSpan: 2 }, "Deductions under Chapter VI-A", ""],
        [
          "(a) Section 80C (Provident Fund, LIC, etc.)",
          `Rs. ${agg.deduction80C.toLocaleString()}`,
        ],
        [
          "9.",
          {
            content: "Total Chapter VI-A Deductions",
            styles: { fontStyle: "bold" },
          },
          {
            content: `Rs. ${agg.totalChapterVIA.toLocaleString()}`,
            styles: { fontStyle: "bold" },
          },
        ],
        [
          "10.",
          {
            content: "Total Taxable Income (7 - 9)",
            styles: { fontStyle: "bold" },
          },
          {
            content: `Rs. ${agg.totalTaxableIncome.toLocaleString()}`,
            styles: { fontStyle: "bold" },
          },
        ],
        [
          "11.",
          "Tax on Total Income",
          `Rs. ${agg.taxOnTotalIncome.toLocaleString()}`,
        ],
        [
          "12.",
          "Health and Education Cess @ 4%",
          `Rs. ${agg.healthAndEducationCess.toLocaleString()}`,
        ],
        [
          "13.",
          { content: "Tax Payable (11 + 12)", styles: { fontStyle: "bold" } },
          {
            content: `Rs. ${agg.finalTaxLiability.toLocaleString()}`,
            styles: { fontStyle: "bold" },
          },
        ],
        ["14.", "Less: Relief under section 89", "Rs. 0"],
        [
          "15.",
          {
            content: "Net Tax Payable (13 - 14)",
            styles: { fontStyle: "bold" },
          },
          {
            content: `Rs. ${agg.finalTaxLiability.toLocaleString()}`,
            styles: { fontStyle: "bold" },
          },
        ],
      ],
    });

    // --- VERIFICATION ---
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Verification", 14, doc.lastAutoTable.finalY + 10);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    const verificationText = `I, _________________, son/daughter of _________________ working in the capacity of _________________ do hereby certify that the information given above is true, complete and correct and is based on the books of account, documents, TDS statements, and other available records.`;
    doc.text(verificationText, 14, doc.lastAutoTable.finalY + 16, {
      maxWidth: 180,
      lineHeightFactor: 1.5,
    });

    doc.text(`Place: _________________`, 14, doc.lastAutoTable.finalY + 35);
    doc.text(`Date:  _________________`, 14, doc.lastAutoTable.finalY + 42);

    doc.text(
      `_________________________________`,
      130,
      doc.lastAutoTable.finalY + 35,
    );
    doc.text(
      `Signature of person responsible for deduction of tax`,
      120,
      doc.lastAutoTable.finalY + 42,
    );

    return doc;
  };

  const handleGeneratePartB = async (e) => {
    e.preventDefault();
    if (!partBEmployee) {
      toast.error("Please select an employee");
      return;
    }

    try {
      setGeneratingPartB(true);
      toast.loading("Gathering annual payroll data...", { id: "partb" });

      const res = await fetch(
        `/api/payroll/taxes/generate-part-b?employeeId=${partBEmployee}&financialYear=${partBFY}`,
      );
      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || "Failed to generate Part B");
      }

      toast.loading("Drawing Official PDF...", { id: "partb" });

      const { data } = result;
      const doc = drawPartBPdf(data);

      // Save the PDF
      doc.save(
        `Form16_PartB_${data.employee.name.replace(/ /g, "_")}_${data.financialYear}.pdf`,
      );

      toast.success("Form 16 Part B generated and downloaded!", {
        id: "partb",
      });
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to generate Form 16 Part B", {
        id: "partb",
      });
    } finally {
      setGeneratingPartB(false);
    }
  };

  const handleBulkPublish = async (e) => {
    e.preventDefault();
    if (!bulkZip) return toast.error("Please select a ZIP file");

    try {
      setBulkProcessing(true);
      const zip = new JSZip();
      const arrayBuffer = await bulkZip.arrayBuffer();
      const zipContent = await zip.loadAsync(arrayBuffer);

      const pdfFiles = Object.values(zipContent.files).filter(
        (f) => !f.dir && f.name.toLowerCase().endsWith(".pdf"),
      );
      if (pdfFiles.length === 0) throw new Error("No PDFs found in the ZIP");

      setBulkTotal(pdfFiles.length);
      setBulkProgress(0);

      for (const file of pdfFiles) {
        try {
          const panMatch = file.name.match(/[A-Z]{5}[0-9]{4}[A-Z]/i);
          if (!panMatch) {
            console.warn(`Could not extract PAN from filename: ${file.name}`);
            continue;
          }

          const pan = panMatch[0].toUpperCase();
          const employee = employees.find(
            (emp) => (emp.salaryDetails?.panNumber || emp.personalDetails?.panNumber)?.toUpperCase() === pan,
          );

          if (employee) {
            // 1. Generate Part B
            const res = await fetch(
              `/api/payroll/taxes/generate-part-b?employeeId=${employee._id}&financialYear=${selectedFY}`,
            );
            const result = await res.json();

            if (result.success) {
              const partBDoc = drawPartBPdf(result.data);
              const partBArrayBuffer = partBDoc.output("arraybuffer");

              // 2. Load Part A from ZIP
              const partABytes = await file.async("uint8array");

              // 3. Merge using pdf-lib
              const mergedPdf = await PDFDocument.create();

              const partAPdfDoc = await PDFDocument.load(partABytes);
              const partAPages = await mergedPdf.copyPages(
                partAPdfDoc,
                partAPdfDoc.getPageIndices(),
              );
              partAPages.forEach((page) => mergedPdf.addPage(page));

              const partBPdfDoc = await PDFDocument.load(partBArrayBuffer);
              const partBPages = await mergedPdf.copyPages(
                partBPdfDoc,
                partBPdfDoc.getPageIndices(),
              );
              partBPages.forEach((page) => mergedPdf.addPage(page));

              const mergedPdfBytes = await mergedPdf.save();

              // 4. Upload merged PDF
              const formData = new FormData();
              formData.append("employeeId", employee._id);
              formData.append("financialYear", selectedFY);

              const blob = new Blob([mergedPdfBytes], {
                type: "application/pdf",
              });
              formData.append("partA", blob, `Form16_Merged_${pan}.pdf`); // we upload as partA or merged

              await fetch("/api/payroll/taxes/documents", {
                method: "POST",
                body: formData,
              });
            }
          }
        } catch (err) {
          console.error("Error processing file", file.name, err);
        } finally {
          setBulkProgress((p) => p + 1);
        }
      }

      toast.success("Bulk merge & publish completed!");
      if (selectedEmployee) {
        // Refresh list if an employee is currently selected
        fetch(
          `/api/payroll/taxes/documents?employeeId=${selectedEmployee}&financialYear=${selectedFY}`,
        )
          .then((res) => res.json())
          .then((data) => {
            if (data.success) setDocuments(data.documents || []);
          });
      }
    } catch (err) {
      toast.error(err.message || "Failed to process zip");
    } finally {
      setBulkProcessing(false);
      setBulkZip(null);
      setBulkTotal(0);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedEmployee || !selectedFY || (!partA && !partB)) {
      toast.error(
        "Please select an employee, financial year, and at least one file.",
      );
      return;
    }

    const formData = new FormData();
    if (partA) formData.append("partA", partA);
    if (partB) formData.append("partB", partB);
    formData.append("employeeId", selectedEmployee);
    formData.append("financialYear", selectedFY);

    try {
      setUploading(true);
      const res = await fetch("/api/payroll/taxes/documents", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        toast.success("Form 16 uploaded successfully!");
        setPartA(null);
        setPartB(null);
        // Refresh list
        setDocuments([
          data.document,
          ...documents.filter((d) => d._id !== data.document._id),
        ]);

        // reset file inputs visually
        const fileInputA = document.getElementById("form16-partA");
        if (fileInputA) fileInputA.value = "";
        const fileInputB = document.getElementById("form16-partB");
        if (fileInputB) fileInputB.value = "";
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
        <h1 className="text-3xl font-black text-slate-900">
          Tax Compliance & Form 16
        </h1>
        <p className="text-slate-500 mt-2">
          Upload and manage official TRACES Form 16 documents for employees.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column Controls */}
        <div className="lg:col-span-1 space-y-6">
          {/* Form 24Q Export Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Download className="w-5 h-5 text-green-600" />
              Generate Form 24Q
            </h2>
            <form onSubmit={handleExport24Q} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">
                  Financial Year
                </label>
                <select
                  value={exportFY}
                  onChange={(e) => setExportFY(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none"
                >
                  <option value="2024-25">2024-25</option>
                  <option value="2025-26">2025-26</option>
                  <option value="2026-27">2026-27</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">
                  Quarter
                </label>
                <select
                  value={exportQuarter}
                  onChange={(e) => setExportQuarter(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none"
                >
                  <option value="Q1">Q1 (Apr - Jun)</option>
                  <option value="Q2">Q2 (Jul - Sep)</option>
                  <option value="Q3">Q3 (Oct - Dec)</option>
                  <option value="Q4">Q4 (Jan - Mar)</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={exporting24Q}
                className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white rounded-xl font-bold transition-colors flex justify-center items-center gap-2"
              >
                {exporting24Q ? (
                  <>Exporting...</>
                ) : (
                  <>
                    <Download className="w-4 h-4" /> Export Excel
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Upload Form */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-600" />
              Upload Form 16
            </h2>

            <form onSubmit={handleUpload} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">
                  Select Employee
                </label>
                <select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">-- Choose Employee --</option>
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.personalDetails?.firstName}{" "}
                      {emp.personalDetails?.lastName} (
                      {emp.jobDetails?.employeeId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">
                  Financial Year
                </label>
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
                <label className="text-xs font-bold text-slate-500 uppercase">
                  Form 16 (Part A or Merged)
                </label>
                <input
                  id="form16-partA"
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setPartA(e.target.files[0])}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">
                  Form 16 Part B (Optional Merge)
                </label>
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

          {/* Bulk Publish Form 16 Card */}
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl p-6 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 z-0"></div>
            <div className="relative z-10">
              <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-indigo-400" />
                Bulk Merge & Publish
              </h2>
              <p className="text-xs text-indigo-200 mb-5 leading-relaxed">
                Upload a ZIP of TRACES Part A PDFs. The system will auto-match
                PANs, generate Part B, merge them into single PDFs, and
                instantly publish to all ESS portals!
              </p>

              <form onSubmit={handleBulkPublish} className="space-y-4">
                <div>
                  <input
                    type="file"
                    accept=".zip"
                    onChange={(e) => setBulkZip(e.target.files[0])}
                    onClick={(e) => {
                      e.target.value = null;
                    }}
                    className="w-full p-2 bg-white/10 border border-white/20 rounded-xl text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-white file:text-indigo-900 hover:file:bg-indigo-50 text-white"
                  />
                </div>

                {bulkProcessing && bulkTotal > 0 && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-indigo-200">
                      <span>Processing...</span>
                      <span>
                        {bulkProgress} / {bulkTotal}
                      </span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-1.5">
                      <div
                        className="bg-indigo-400 h-1.5 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(5, (bulkProgress / bulkTotal) * 100)}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={bulkProcessing || !bulkZip}
                  className="w-full flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-400 text-white p-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  {bulkProcessing ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>{" "}
                      Merging & Publishing...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Upload className="w-4 h-4" /> Start Bulk Publish
                    </span>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Form 16 Part B Auto-Generator Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 z-0"></div>
            <div className="relative z-10">
              <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <FileSignature className="w-5 h-5 text-blue-600" />
                Generate Form 16 (Part B)
              </h2>
              <p className="text-xs text-slate-500 mb-5">
                Automatically calculate standard deductions, 80C, and generate
                the official Income Tax Part B Annexure PDF.
              </p>
              <form onSubmit={handleGeneratePartB} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase">
                    Employee
                  </label>
                  <select
                    value={partBEmployee}
                    onChange={(e) => setPartBEmployee(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  >
                    <option value="">Select Employee...</option>
                    {employees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.personalDetails?.firstName}{" "}
                        {emp.personalDetails?.lastName} (
                        {emp.jobDetails?.employeeId})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase">
                    Financial Year
                  </label>
                  <select
                    value={partBFY}
                    onChange={(e) => setPartBFY(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="2024-25">2024-25</option>
                    <option value="2025-26">2025-26</option>
                    <option value="2026-27">2026-27</option>
                  </select>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={generatingPartB}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
                  >
                    {generatingPartB ? (
                      <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>{" "}
                        Generating PDF...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <FileText className="w-4 h-4" /> Generate PDF
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Right Column (Upload Form 16 & Documents list) */}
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
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 border border-slate-100 rounded-xl hover:border-indigo-100 hover:bg-indigo-50/30 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">
                        {doc.fileName || "Form 16"}
                      </h4>
                      <p className="text-xs text-slate-500">
                        FY {doc.financialYear} • Uploaded{" "}
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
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
