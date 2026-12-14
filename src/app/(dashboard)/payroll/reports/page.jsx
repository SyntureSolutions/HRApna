"use client";

import React, { useState, useEffect } from "react";
import {
  FileSpreadsheet,
  Calculator,
  Download,
  TableProperties,
  Receipt,
  Coins,
  ArrowDownToLine,
  Printer,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  Upload,
} from "lucide-react";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";

export default function PayrollReportsPage() {
  const [month, setMonth] = useState(2); // February default
  const [year, setYear] = useState(2026); // 2026 default
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("reconciliation"); // reconciliation, register, jv
  const [activeJVTab, setActiveJVTab] = useState("salaryJV"); // salaryJV, pfJV, tdsJV, etc.
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = React.useRef(null);

  const [reconData, setReconData] = useState([]);
  const [registerData, setRegisterData] = useState(null);
  const [jvData, setJvData] = useState(null);
  const [ecrData, setEcrData] = useState([]);
  const [esicEcrData, setEsicEcrData] = useState([]);
  const [ptEcrData, setPtEcrData] = useState([]);
  const [isDraftPayroll, setIsDraftPayroll] = useState(false);

  // Trigger calculation and fetch data
  const handleCalculate = async () => {
    setLoading(true);
    try {
      // Fetch Pay Reconciliation Data
      const reconRes = await fetch(
        `/api/payroll/reports/reconciliation?month=${month}&year=${year}`,
      );
      const reconJson = await reconRes.json();

      // Fetch Pay Register Summary Data
      const regRes = await fetch(
        `/api/payroll/reports/pay-register?month=${month}&year=${year}`,
      );
      const regJson = await regRes.json();

      // Fetch JV Posting Data
      const jvRes = await fetch(
        `/api/payroll/reports/jv-posting?month=${month}&year=${year}`,
      );
      const jvJson = await jvRes.json();

      // Fetch PF ECR Data
      const ecrRes = await fetch(
        `/api/payroll/reports/pf-ecr?month=${month}&year=${year}`,
      );
      const ecrJson = await ecrRes.json();

      // Fetch ESIC ECR Data
      const esicEcrRes = await fetch(
        `/api/payroll/reports/esic-ecr?month=${month}&year=${year}`,
      );
      const esicEcrJson = await esicEcrRes.json();

      // Fetch PT ECR Data
      const ptEcrRes = await fetch(
        `/api/payroll/reports/pt-ecr?month=${month}&year=${year}`,
      );
      const ptEcrJson = await ptEcrRes.json();

      if (reconJson.success && regJson.success && jvJson.success) {
        let finalRecon = reconJson.data || [];
        let finalJv = jvJson.jvData || {};
        if (ecrJson.success) {
          setEcrData(ecrJson.data || []);
        }
        if (esicEcrJson.success) {
          setEsicEcrData(esicEcrJson.data || []);
        }
        setIsDraftPayroll(!!(ecrJson.hasDraft || esicEcrJson.hasDraft));
        if (ptEcrJson.success) {
          setPtEcrData(ptEcrJson.data || []);
        }

        // Fetch Legacy Data
        try {
          const legacyRes = await fetch(
            `/api/payroll/legacy-jv?month=${month}&year=${year}`,
          );
          const legacyJson = await legacyRes.json();
          if (
            legacyJson.success &&
            legacyJson.legacyData &&
            legacyJson.legacyData.length > 0
          ) {
            legacyJson.legacyData.forEach((record) => {
              const raw = record.rawData;

              finalRecon.push({
                EMP_CODE:
                  raw["EMP_CODE"] ||
                  raw["Employee Code"] ||
                  record.employeeCode,
                EMP_NAME:
                  raw["EMP_NAME"] ||
                  raw["Employee Name"] ||
                  record.employeeName,
                DESIG_NAME:
                  raw["DESIG_NAME"] || raw["Designation"] || "Imported",
                COSTCENTER_NAME:
                  raw["COSTCENTER_NAME"] || raw["Cost Center"] || "Unknown",
                BASIC_ACT: parseFloat(raw["BASIC_ACT"] || raw["Basic"] || 0),
                BASIC_AMT: parseFloat(raw["BASIC_AMT"] || raw["Basic"] || 0),
                HRA_AMT: parseFloat(raw["HRA_AMT"] || raw["HRA"] || 0),
                GROSS_INCOME_AMT: parseFloat(
                  raw["GROSS_INCOME_AMT"] || raw["Gross"] || 0,
                ),
                PROVIDENT_FUND_AMT: parseFloat(raw["PF"] || 0),
                TAX_DEDUCTION_AMT: parseFloat(
                  raw["INCOME_TAX"] || raw["TDS"] || 0,
                ),
                NET_PAY_AMT: parseFloat(
                  raw["NET_PAY_AMT"] || raw["Net Pay"] || 0,
                ),
              });

              if (finalJv.salaryJV && parseFloat(raw["BASIC_AMT"] || 0) > 0) {
                finalJv.salaryJV.push({
                  type: "Debit",
                  account: "600001",
                  costCenter: raw["COSTCENTER_NAME"] || "Unknown",
                  amount: parseFloat(raw["BASIC_AMT"]),
                  text: "BASIC (Imported)",
                  location: raw["LOCATION_NAME"] || "Imported",
                });
              }

              if (
                finalJv.incomeTaxJV &&
                parseFloat(raw["INCOME_TAX"] || 0) > 0
              ) {
                finalJv.incomeTaxJV.push({
                  account: "210500",
                  postingDate: "31-05-2026",
                  employeeCode: record.employeeCode,
                  employeeName: record.employeeName,
                  amount: parseFloat(raw["INCOME_TAX"]),
                  text: "TDS (Imported)",
                });
              }
            });
          }
        } catch (legacyErr) {
          console.error("Error fetching legacy data:", legacyErr);
        }

        setReconData(finalRecon);
        setRegisterData(regJson);
        setJvData(finalJv);
        // toast.success("Payroll calculated and reports populated successfully!"); // Removed to prevent sticky toast
      } else {
        toast.error("Failed to generate some report details.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error communicating with payroll engine.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleCalculate();
  }, [month, year]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        // Send to backend
        const res = await fetch("/api/payroll/legacy-jv", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ month, year, rows: data }),
        });

        const result = await res.json();
        if (res.ok) {
          toast.success("Legacy JV Data Imported Successfully!");
          handleCalculate(); // Refresh UI
        } else {
          toast.error(result.error || "Failed to import data");
        }
      } catch (error) {
        console.error("Error importing file", error);
        toast.error("Error reading file");
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsBinaryString(file);
  };

  const downloadLegacyTemplate = () => {
    const templateData = [
      {
        "Employee Code": "EMP001",
        "Employee Name": "Amit Sharma",
        "Designation": "Software Engineer",
        "Cost Center": "HQ-Tech",
        "Basic": 25000,
        "HRA": 10000,
        "Gross": 35000,
        "PF": 1800,
        "TDS": 500,
        "Net Pay": 32700
      }
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "LegacyPayroll");
    XLSX.writeFile(wb, "Legacy_Payroll_Template.xlsx");
  };

    // Excel (.xlsx) download helper for ESIC ECR
  const downloadESICXlsx = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error("No data available to export.");
      return;
    }
    const excelRows = data.map((row) => ({
      "IP Number": String(row.ipNumber || ""),
      "IP Name": row.ipName || "",
      "No of Days for which wages paid/payable during the month": Number(row.noOfDays || 0),
      "Total Monthly Wages": Number(row.totalWages || 0),
      "Reason Code for Zero workings days": Number(row.reasonCode || 0),
      "Last Working Day": row.lastWorkingDay || ""
    }));

    const ws = XLSX.utils.json_to_sheet(excelRows);
    ws["!cols"] = [
      { wch: 16 },
      { wch: 25 },
      { wch: 35 },
      { wch: 20 },
      { wch: 25 },
      { wch: 18 }
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "ESIC_Contribution");
    XLSX.writeFile(wb, `${filename}.xlsx`);
    toast.success("ESIC Excel (.xlsx) downloaded successfully!");
  };

  // Excel (.xlsx) download helper for PF ECR
  const downloadECRXlsx = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error("No data available to export.");
      return;
    }
    const excelRows = data.map((row) => ({
      "UAN": String(row.uan || ""),
      "Member Name": row.memberName || "",
      "Gross Wages": Number(row.grossWages || 0),
      "EPF Wages": Number(row.epfWages || 0),
      "EPS Wages": Number(row.epsWages || 0),
      "EDLI Wages": Number(row.edliWages || 0),
      "EPF Contribution (12%)": Number(row.epfContribution || 0),
      "EPS Contribution (8.33%)": Number(row.epsContribution || 0),
      "EPF/EPS Difference (3.67%)": Number(row.epfEpsDifference || 0),
      "NCP Days": Number(row.ncpDays || 0),
      "Refund of Advances": Number(row.refundOfAdvances || 0)
    }));

    const ws = XLSX.utils.json_to_sheet(excelRows);
    ws["!cols"] = [
      { wch: 16 },
      { wch: 25 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 20 },
      { wch: 20 },
      { wch: 22 },
      { wch: 12 },
      { wch: 18 }
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "PF_ECR");
    XLSX.writeFile(wb, `${filename}.xlsx`);
    toast.success("PF ECR Excel (.xlsx) downloaded successfully!");
  };

    // Helper to trigger CSV downloads
  const downloadESICTxt = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error("No data available to export.");
      return;
    }
    const txtRows = [];
    for (const row of data) {
      const values = [
        row.ipNumber || "",
        row.ipName || "",
        row.noOfDays || 0,
        row.totalWages || 0,
        row.reasonCode || "0",
        row.lastWorkingDay || ""
      ];
      txtRows.push(values.join("#~#"));
    }
    const blob = new Blob([txtRows.join("\n")], {
      type: "text/plain;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.txt`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadECRTxt = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error("No data available to export.");
      return;
    }
    const txtRows = [];
    for (const row of data) {
      const values = [
        row.uan || "",
        row.memberName || "",
        row.grossWages || 0,
        row.epfWages || 0,
        row.epsWages || 0,
        row.edliWages || 0,
        row.epfContribution || 0,
        row.epsContribution || 0,
        row.epfEpsDifference || 0,
        row.ncpDays || 0,
        row.refundOfAdvances || 0,
      ];
      txtRows.push(values.join("#~#"));
    }
    const blob = new Blob([txtRows.join("\n")], {
      type: "text/plain;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.txt`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadCSV = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error("No data available to export.");
      return;
    }
    const headers = Object.keys(data[0]);
    const csvRows = [];
    csvRows.push(headers.join(","));

    for (const row of data) {
      const values = headers.map((header) => {
        const val = row[header];
        const valStr =
          val !== undefined && val !== null
            ? String(val).replace(/"/g, '""')
            : "";
        return `"${valStr}"`;
      });
      csvRows.push(values.join(","));
    }

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`${filename}.csv exported successfully!`);
  };

  const exportPayReconciliation = () => {
    // Generate clean output structure mapping the 144 columns directly
    const formattedRows = reconData.map((r) => {
      const row = {};
      Object.keys(r).forEach((key) => {
        if (typeof r[key] !== "object") {
          row[key] = r[key];
        }
      });
      return row;
    });
    downloadCSV(formattedRows, `PAY_RECONCILIATION_REPORT_${month}_${year}`);
  };

  const exportPayRegister = () => {
    if (!registerData) return;
    const items = [];
    // Add header rows
    items.push({
      Section: "Report Title",
      Head: registerData.header.title,
      Amount: "",
    });
    items.push({
      Section: "Company",
      Head: registerData.header.company,
      Amount: "",
    });
    items.push({
      Section: "Employees Count",
      Head: registerData.header.employeeCount,
      Amount: "",
    });
    items.push({ Section: "", Head: "", Amount: "" });

    // Earnings
    items.push({
      Section: "EARNINGS",
      Head: "Basic",
      Amount: registerData.earnings.basic,
    });
    items.push({
      Section: "EARNINGS",
      Head: "HRA",
      Amount: registerData.earnings.hra,
    });
    items.push({
      Section: "EARNINGS",
      Head: "Education Allowance",
      Amount: registerData.earnings.educationAllowance,
    });
    items.push({
      Section: "EARNINGS",
      Head: "Personal Allowance",
      Amount: registerData.earnings.personalAllowance,
    });
    items.push({
      Section: "EARNINGS",
      Head: "Stipend",
      Amount: registerData.earnings.stipend,
    });
    items.push({
      Section: "EARNINGS",
      Head: "Fuel",
      Amount: registerData.earnings.fuel,
    });
    items.push({
      Section: "EARNINGS",
      Head: "Driver",
      Amount: registerData.earnings.driver,
    });
    items.push({
      Section: "EARNINGS",
      Head: "LTA",
      Amount: registerData.earnings.lta,
    });
    items.push({
      Section: "EARNINGS",
      Head: "Bonus",
      Amount: registerData.earnings.bonus,
    });
    items.push({
      Section: "EARNINGS",
      Head: "Leave Encashment",
      Amount: registerData.earnings.leaveEncashment,
    });
    items.push({
      Section: "EARNINGS",
      Head: "Misc Earnings",
      Amount: registerData.earnings.miscEarnings,
    });
    items.push({
      Section: "EARNINGS",
      Head: "Gross Earnings",
      Amount: registerData.earnings.totalGrossEarnings,
    });
    items.push({ Section: "", Head: "", Amount: "" });

    // Deductions
    items.push({
      Section: "DEDUCTIONS",
      Head: "PF",
      Amount: registerData.deductions.pf,
    });
    items.push({
      Section: "DEDUCTIONS",
      Head: "PT",
      Amount: registerData.deductions.pt,
    });
    items.push({
      Section: "DEDUCTIONS",
      Head: "LWF",
      Amount: registerData.deductions.lwf,
    });
    items.push({
      Section: "DEDUCTIONS",
      Head: "Income Tax (TDS)",
      Amount: registerData.deductions.incomeTax,
    });
    items.push({
      Section: "DEDUCTIONS",
      Head: "ESI",
      Amount: registerData.deductions.esi,
    });
    items.push({
      Section: "DEDUCTIONS",
      Head: "Gross Deductions",
      Amount: registerData.deductions.totalGrossDeductions,
    });
    items.push({ Section: "", Head: "", Amount: "" });

    // Final
    items.push({
      Section: "SUMMARY",
      Head: "Rounding Off",
      Amount: registerData.final.roundingOff,
    });
    items.push({
      Section: "SUMMARY",
      Head: "Net Salary Payable",
      Amount: registerData.final.netSalaryPayable,
    });

    downloadCSV(items, `PAY_REGISTER_SUMMARY_${month}_${year}`);
  };

  const exportJVSheet = () => {
    if (!jvData) return;
    // Download currently selected active JV tab
    let dataToExport = [];
    if (activeJVTab === "salaryJV") dataToExport = jvData.salaryJV;
    else if (activeJVTab === "gratuityJV") dataToExport = jvData.gratuityJV;
    else if (activeJVTab === "leaveSalaryJV")
      dataToExport = jvData.leaveSalaryJV;
    else if (activeJVTab === "pfJV") dataToExport = jvData.pfJV;
    else if (activeJVTab === "esicJV") dataToExport = jvData.esicJV;
    else if (activeJVTab === "mlwfJV") dataToExport = jvData.mlwfJV;
    else if (activeJVTab === "incomeTaxJV") dataToExport = jvData.incomeTaxJV;
    else if (activeJVTab === "bonusJV") dataToExport = jvData.bonusJV;
    else if (activeJVTab === "netPayableJV") dataToExport = jvData.netPayableJV;
    else if (activeJVTab === "expensesReimbursementJV")
      dataToExport = jvData.expensesReimbursementJV;
    else if (activeJVTab === "FNFJV") dataToExport = jvData.FNFJV;
    else if (activeJVTab === "overtimeJV") dataToExport = jvData.overtimeJV;
    else if (activeJVTab === "contractorPayrollJV")
      dataToExport = jvData.contractorPayrollJV;

    downloadCSV(
      dataToExport,
      `${activeJVTab.toUpperCase()}_POSTING_SHEET_${month}_${year}`,
    );
  };

  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  const years = [2025, 2026, 2027];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 bg-slate-50/50 min-h-screen text-slate-800">
      {/* Top Header Card */}
      <div className="bg-gradient-to-br from-[#7F00FF] via-[#8F2BFF] to-[#8b5cf6] rounded-3xl p-8 shadow-xl shadow-indigo-100/50 text-white relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-6 border border-indigo-200/25">
        <div className="absolute right-0 bottom-0 top-0 opacity-10 pointer-events-none">
          <FileSpreadsheet
            size={300}
            className="translate-y-1/4 translate-x-1/4"
          />
        </div>
        <div className="space-y-2 relative z-10 max-w-xl">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-100/80 bg-white/10 px-3 py-1 rounded-full backdrop-blur-md">
            Payroll Engine
          </span>
          <h1 className="text-3xl font-black tracking-tight mt-1.5">
            Pay Reconciliation & JV Ledger
          </h1>
          <p className="text-indigo-100/90 font-medium text-sm leading-relaxed mt-1">
            Execute calculations, audit the 144-field pay reconciliation sheet,
            check PT/statutory limits, and download cost-center mapped Journal
            Vouchers.
          </p>
        </div>
        {/* Date Selector controls */}
        <div className="flex flex-wrap items-center gap-4 relative z-10 bg-white/10 p-4 rounded-2xl border border-white/20 backdrop-blur-md shadow-lg">
          <div className="flex flex-col">
            <span className="text-xs uppercase text-indigo-100 font-bold mb-1.5 tracking-wider">
              Payroll Month
            </span>
            <select
              value={month}
              onChange={(e) => setMonth(parseInt(e.target.value))}
              className="bg-slate-900/40 backdrop-blur-md text-white rounded-xl px-3.5 py-2.5 border border-white/20 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all hover:bg-white/10 cursor-pointer"
            >
              {months.map((m) => (
                <option
                  key={m.value}
                  value={m.value}
                  className="text-slate-800 font-medium"
                >
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <span className="text-xs uppercase text-indigo-100 font-bold mb-1.5 tracking-wider">
              Year
            </span>
            <select
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
              className="bg-slate-900/40 backdrop-blur-md text-white rounded-xl px-3.5 py-2.5 border border-white/20 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all hover:bg-white/10 cursor-pointer"
            >
              {years.map((y) => (
                <option
                  key={y}
                  value={y}
                  className="text-slate-800 font-medium"
                >
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".xlsx, .xls, .csv"
              className="hidden"
            />
            <div className="flex gap-2">
              <button
                onClick={downloadLegacyTemplate}
                className="bg-white/10 text-white hover:bg-white/20 border border-white/20 rounded-xl px-4 py-2 flex items-center justify-center gap-2 font-bold shadow-md transition-all cursor-pointer"
              >
                <Download size={18} /> Template
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || loading}
                className="bg-emerald-500/20 text-white hover:bg-emerald-500/30 border border-emerald-500/30 rounded-xl px-6 py-2 flex items-center justify-center gap-2 font-bold shadow-md transition-all cursor-pointer"
              >
                {isUploading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Upload size={18} />
                )}
                {isUploading ? "Importing..." : "Legacy Payroll Import"}
              </button>
            </div>
          </div>
          <button
            onClick={handleCalculate}
            disabled={loading}
            className="bg-white text-indigo-600 hover:bg-indigo-50 disabled:bg-indigo-100 disabled:text-indigo-400 rounded-xl px-6 py-2.5 mt-auto flex items-center justify-center gap-2 font-black shadow-md shadow-indigo-900/10 transition-all transform hover:-translate-y-0.5 active:translate-y-0 active:scale-95 duration-200 cursor-pointer"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin text-indigo-600" />
            ) : (
              <Calculator size={18} className="text-indigo-600" />
            )}
            {loading ? "Calculating..." : "Recalculate"}
          </button>
        </div>
      </div>

      {/* Main Tab Controls */}
      <div className="flex flex-wrap bg-slate-100/60 p-1.5 rounded-2xl gap-2 w-fit border border-slate-200/50 shadow-sm">
        <button
          onClick={() => setActiveTab("reconciliation")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-extrabold transition-all text-sm cursor-pointer ${
            activeTab === "reconciliation"
              ? "bg-white text-indigo-600 shadow-sm border border-slate-200/40"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/30"
          }`}
        >
          <TableProperties size={18} />
          144-Column Pay Reconciliation
        </button>
        <button
          onClick={() => setActiveTab("register")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-extrabold transition-all text-sm cursor-pointer ${
            activeTab === "register"
              ? "bg-white text-indigo-600 shadow-sm border border-slate-200/40"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/30"
          }`}
        >
          <Receipt size={18} />
          Pay Register JV Report
        </button>
        <button
          onClick={() => setActiveTab("jv")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-extrabold transition-all text-sm cursor-pointer ${
            activeTab === "jv"
              ? "bg-white text-indigo-600 shadow-sm border border-slate-200/40"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/30"
          }`}
        >
          <Coins size={18} />
          13 JV Posting Sheets
        </button>
        <button
          onClick={() => setActiveTab("pf-ecr")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-extrabold transition-all text-sm cursor-pointer ${
            activeTab === "pf-ecr"
              ? "bg-white text-indigo-600 shadow-sm border border-slate-200/40"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/30"
          }`}
        >
          <ShieldAlert size={18} />
          PF ECR Return
        </button>
        <button
          onClick={() => setActiveTab("esic-ecr")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-extrabold transition-all text-sm cursor-pointer ${
            activeTab === "esic-ecr"
              ? "bg-white text-indigo-600 shadow-sm border border-slate-200/40"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/30"
          }`}
        >
          <ShieldAlert size={18} />
          ESIC ECR Return
        </button>
        <button
          onClick={() => setActiveTab("pt-ecr")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-extrabold transition-all text-sm cursor-pointer ${
            activeTab === "pt-ecr"
              ? "bg-white text-indigo-600 shadow-sm border border-slate-200/40"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/30"
          }`}
        >
          <ShieldAlert size={18} />
          PT ECR Return
        </button>
      </div>

      {/* TABS CONTAINER */}
      <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-slate-100 min-h-[400px]">
        {/* 1. RECONCILIATION TAB */}
        {activeTab === "reconciliation" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  Pay Reconciliation Sheet
                </h2>
                <p className="text-slate-500 text-sm mt-0.5">
                  Previewing core employee master details, earnings, and net pay
                  columns.
                </p>
              </div>
              <button
                onClick={exportPayReconciliation}
                className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 shadow-md shadow-emerald-100 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <Download size={18} />
                Export 144-Column Master (CSV)
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.015)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="p-4 whitespace-nowrap">EMP_CODE</th>
                    <th className="p-4 whitespace-nowrap">EMP_NAME</th>
                    <th className="p-4 whitespace-nowrap">DESIGNATION</th>
                    <th className="p-4 whitespace-nowrap">COST CENTER</th>
                    <th className="p-4 whitespace-nowrap text-right">
                      BASIC_ACT
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      BASIC_AMT
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      HRA_AMT
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      GROSS_INCOME
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      PF_DEDUCTION
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      PT_DEDUCTION
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      ESIC_DEDUCTION
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      MLWF_DEDUCTION
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      TDS_DEDUCTION
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      OTHER_DEDUCTIONS
                    </th>
                    <th className="p-4 whitespace-nowrap text-right text-rose-600">
                      TOTAL_DEDUCTIONS
                    </th>
                    <th className="p-4 whitespace-nowrap text-right font-black">
                      NET_PAYABLE
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/70">
                  {reconData.map((row, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-indigo-50/20 transition-colors duration-150"
                    >
                      <td className="p-4 font-bold text-slate-900">
                        {row.EMP_CODE}
                      </td>
                      <td className="p-4 font-semibold text-slate-800">
                        {row.EMP_NAME}
                      </td>
                      <td className="p-4 text-slate-500 font-medium">
                        {row.DESIG_NAME}
                      </td>
                      <td className="p-4 text-slate-500 font-medium">
                        {row.COSTCENTER_NAME}
                      </td>
                      <td className="p-4 text-right font-medium text-slate-500">
                        ₹{row.BASIC_ACT?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-bold text-slate-900">
                        ₹{row.BASIC_AMT?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-bold text-slate-900">
                        ₹{row.HRA_AMT?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-extrabold text-slate-900">
                        ₹{row.GROSS_INCOME_AMT?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-semibold text-rose-600">
                        ₹{(row.PROVIDENT_FUND_AMT || 0).toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-semibold text-rose-600">
                        ₹{(row.PROFESSIONAL_TAX_AMT || 0).toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-semibold text-rose-600">
                        ₹{(row.ESIC_AMT || 0).toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-semibold text-rose-600">
                        ₹{(row.MLWF_AMT || 0).toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-semibold text-rose-600">
                        ₹{(row.TAX_DEDUCTION_AMT || 0).toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-semibold text-rose-600">
                        ₹{(row.OTHER_DEDUCTIONS_AMT || 0).toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-bold text-rose-700">
                        ₹{row.TOTAL_DEDUCTIONS_AMT?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-black text-emerald-600 text-[15px]">
                        ₹{row.NET_PAY_AMT?.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  {reconData.length === 0 && (
                    <tr>
                      <td
                        colSpan={16}
                        className="text-center p-12 text-slate-400 font-semibold"
                      >
                        No calculation data found. Please trigger recalculation.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. PAY REGISTER TAB */}
        {activeTab === "register" && registerData && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  {registerData?.header?.title}
                </h2>
                <p className="text-slate-500 text-sm mt-0.5">
                  Company: {registerData?.header?.company} | Total Employees:{" "}
                  {registerData?.header?.employeeCount}
                </p>
              </div>
              <button
                onClick={exportPayRegister}
                className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 shadow-md shadow-emerald-100 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <Download size={18} />
                Export Pay Register (CSV)
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Earnings Column */}
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-4.5 rounded-2xl flex items-center justify-between shadow-md shadow-emerald-100/50">
                  <span className="font-extrabold flex items-center gap-2">
                    <TrendingUp size={20} className="text-white" />
                    Earnings
                  </span>
                  <span className="text-xl font-black">
                    ₹
                    {(
                      registerData?.earnings?.totalGrossEarnings ?? 0
                    ).toLocaleString()}
                  </span>
                </div>
                <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100 text-sm shadow-[0_8px_30px_rgb(0,0,0,0.015)]">
                  <div className="flex justify-between p-3.5 bg-slate-50/50 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                    <span>Earning Head</span>
                    <span>Amount</span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>Basic</span>
                    <span className="font-bold text-slate-900">
                      ₹{(registerData?.earnings?.basic ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>HRA</span>
                    <span className="font-bold text-slate-900">
                      ₹{(registerData?.earnings?.hra ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>Education Allowance</span>
                    <span className="font-bold text-slate-900">
                      ₹
                      {(
                        registerData?.earnings?.educationAllowance ?? 0
                      ).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>Fuel Allowance</span>
                    <span className="font-bold text-slate-900">
                      ₹{(registerData?.earnings?.fuel ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>LTA</span>
                    <span className="font-bold text-slate-900">
                      ₹{(registerData?.earnings?.lta ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>Special Allowance</span>
                    <span className="font-bold text-slate-900">
                      ₹
                      {(
                        registerData?.earnings?.specialAllowance ?? 0
                      ).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>Stipend</span>
                    <span className="font-bold text-slate-900">
                      ₹{(registerData?.earnings?.stipend ?? 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Deductions Column */}
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-rose-500 to-pink-600 text-white p-4.5 rounded-2xl flex items-center justify-between shadow-md shadow-rose-100/50">
                  <span className="font-extrabold flex items-center gap-2">
                    <TrendingDown size={20} className="text-white" />
                    Deductions
                  </span>
                  <span className="text-xl font-black">
                    ₹
                    {(
                      registerData?.deductions?.totalGrossDeductions ?? 0
                    ).toLocaleString()}
                  </span>
                </div>
                <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100 text-sm shadow-[0_8px_30px_rgb(0,0,0,0.015)]">
                  <div className="flex justify-between p-3.5 bg-slate-50/50 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                    <span>Deduction Head</span>
                    <span>Amount</span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>Provident Fund (PF)</span>
                    <span className="font-bold text-rose-600">
                      ₹{(registerData?.deductions?.pf ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>Professional Tax (PT)</span>
                    <span className="font-bold text-rose-600">
                      ₹{(registerData?.deductions?.pt ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>Labor Welfare Fund (LWF)</span>
                    <span className="font-bold text-rose-600">
                      ₹{(registerData?.deductions?.lwf ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>Income Tax (TDS)</span>
                    <span className="font-bold text-rose-600">
                      ₹
                      {(
                        registerData?.deductions?.incomeTax ?? 0
                      ).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between p-3.5 items-center font-medium">
                    <span>ESIC</span>
                    <span className="font-bold text-rose-600">
                      ₹{(registerData?.deductions?.esi ?? 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pay Summary Footing */}
            <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white rounded-3xl p-7 flex flex-col md:flex-row items-center justify-between gap-6 mt-8 shadow-xl shadow-indigo-900/10 border border-indigo-950">
              <div className="space-y-1 text-center md:text-left">
                <span className="text-xs uppercase text-indigo-300 font-bold tracking-wider">
                  Final Payout Summary
                </span>
                <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-sm text-indigo-100/80 font-medium">
                  <span>
                    Gross:{" "}
                    <strong className="text-white font-semibold">
                      ₹
                      {(
                        registerData?.final?.grossEarnings ?? 0
                      ).toLocaleString()}
                    </strong>
                  </span>
                  <span className="text-indigo-800">•</span>
                  <span>
                    Deductions:{" "}
                    <strong className="text-white font-semibold">
                      ₹
                      {(
                        registerData?.final?.grossDeductions ?? 0
                      ).toLocaleString()}
                    </strong>
                  </span>
                  <span className="text-indigo-800">•</span>
                  <span>
                    Rounding:{" "}
                    <strong className="text-white font-semibold">
                      ₹{(registerData?.final?.roundingOff ?? 0).toFixed(2)}
                    </strong>
                  </span>
                </div>
              </div>
              <div className="text-center md:text-right">
                <span className="text-xs uppercase text-indigo-300 font-bold tracking-wider block mb-1">
                  Net Salary Payable
                </span>
                <span className="text-3xl font-black text-emerald-400 drop-shadow-sm">
                  ₹
                  {(
                    registerData?.final?.netSalaryPayable ?? 0
                  ).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 3. JV POSTINGS TAB */}
        {activeTab === "jv" && jvData && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  GL Accounts Journal Vouchers
                </h2>
                <p className="text-slate-500 text-sm mt-0.5">
                  Select and review any of the 13 required posting formats for
                  Tally/SAP reconciliation.
                </p>
              </div>
              <button
                onClick={exportJVSheet}
                className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 shadow-md shadow-emerald-100 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <Download size={18} />
                Export Active JV (CSV)
              </button>
            </div>

            {/* 13 Sheets Tabs Selector */}
            <div className="flex flex-wrap gap-2 bg-slate-100/60 p-1.5 rounded-2xl border border-slate-200/50 shadow-sm w-full">
              {[
                { id: "salaryJV", label: "Salary Expense JV" },
                { id: "gratuityJV", label: "Gratuity JV" },
                { id: "leaveSalaryJV", label: "Leave Salary JV" },
                { id: "pfJV", label: "PF JV" },
                { id: "esicJV", label: "ESIC JV" },
                { id: "mlwfJV", label: "MLWF JV" },
                { id: "incomeTaxJV", label: "Income Tax JV" },
                { id: "bonusJV", label: "Bonus JV" },
                { id: "netPayableJV", label: "Net Payable JV" },
                {
                  id: "expensesReimbursementJV",
                  label: "Expenses Reimbursement JV",
                },
                { id: "FNFJV", label: "FNF Settlement JV" },
                { id: "overtimeJV", label: "Overtime JV" },
                { id: "contractorPayrollJV", label: "Contractor JV" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveJVTab(tab.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeJVTab === tab.id
                      ? "bg-gradient-to-r from-[#5046e5] to-[#7c3aed] text-white shadow-sm"
                      : "text-slate-500 hover:bg-white/40 hover:text-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* JV Data Grid Preview */}
            <div className="overflow-x-auto border border-slate-100 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.015)]">
              {activeJVTab === "salaryJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">Entry Type</th>
                      <th className="p-4">GL Account</th>
                      <th className="p-4">Cost Center</th>
                      <th className="p-4 text-right">Amount</th>
                      <th className="p-4">Narration Line Text</th>
                      <th className="p-4">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.salaryJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${row.type === "Debit" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-indigo-50 text-indigo-700 border-indigo-100"}`}
                          >
                            {row.type}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-bold text-slate-700">
                          {row.account}
                        </td>
                        <td className="p-4 font-semibold text-slate-600">
                          {row.costCenter}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          ₹{row.amount?.toLocaleString()}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.location}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeJVTab === "gratuityJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">CC</th>
                      <th className="p-4 text-right">
                        Gratuity Provision Amount
                      </th>
                      <th className="p-4">Expense GL</th>
                      <th className="p-4">Provision GL</th>
                      <th className="p-4">Narration Text</th>
                      <th className="p-4">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.gratuityJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-bold text-slate-800">
                          {row.cc}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          ₹{row.amount?.toLocaleString()}
                        </td>
                        <td className="p-4 font-mono font-semibold text-slate-600">
                          {row.gl1}
                        </td>
                        <td className="p-4 font-mono font-semibold text-slate-600">
                          {row.gl2}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.location}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeJVTab === "leaveSalaryJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">CC</th>
                      <th className="p-4 text-right">Leave Amount</th>
                      <th className="p-4">Expense GL</th>
                      <th className="p-4">Provision GL</th>
                      <th className="p-4">Narration Text</th>
                      <th className="p-4">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.leaveSalaryJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-bold text-slate-800">
                          {row.cc}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          ₹{row.amount?.toLocaleString()}
                        </td>
                        <td className="p-4 font-mono font-semibold text-slate-600">
                          {row.gl1}
                        </td>
                        <td className="p-4 font-mono font-semibold text-slate-600">
                          {row.gl2}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.location}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeJVTab === "pfJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">PF Account GL</th>
                      <th className="p-4">Posting Date</th>
                      <th className="p-4">Cost Center</th>
                      <th className="p-4 text-right">Employee Contribution</th>
                      <th className="p-4 text-right">Employer Share</th>
                      <th className="p-4 text-right">Total PF Payable</th>
                      <th className="p-4">Narration Text</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.pfJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-mono font-bold text-slate-700">
                          {row.account}
                        </td>
                        <td className="p-4 font-semibold text-slate-500">
                          {row.postingDate}
                        </td>
                        <td className="p-4 font-semibold text-slate-600">
                          {row.costCenter}
                        </td>
                        <td className="p-4 text-right font-semibold text-rose-600">
                          ₹{row.employeePF?.toLocaleString()}
                        </td>
                        <td className="p-4 text-right font-semibold text-slate-600">
                          ₹{row.employerPF?.toLocaleString()}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          ₹{row.totalPF?.toLocaleString()}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeJVTab === "esicJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">ESIC Account GL</th>
                      <th className="p-4">Posting Date</th>
                      <th className="p-4">Cost Center</th>
                      <th className="p-4 text-right">Employee ESIC</th>
                      <th className="p-4 text-right">Employer ESIC</th>
                      <th className="p-4 text-right">Total ESIC Payable</th>
                      <th className="p-4">Narration Text</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.esicJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-mono font-bold text-slate-700">
                          {row.account}
                        </td>
                        <td className="p-4 font-semibold text-slate-500">
                          {row.postingDate}
                        </td>
                        <td className="p-4 font-semibold text-slate-600">
                          {row.costCenter}
                        </td>
                        <td className="p-4 text-right font-semibold text-rose-600">
                          ₹{row.employeeESIC?.toLocaleString()}
                        </td>
                        <td className="p-4 text-right font-semibold text-slate-600">
                          ₹{row.employerESIC?.toLocaleString()}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          ₹{row.totalESIC?.toLocaleString()}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeJVTab === "mlwfJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">MLWF Account GL</th>
                      <th className="p-4">Posting Date</th>
                      <th className="p-4">Cost Center</th>
                      <th className="p-4 text-right">Employee Contribution</th>
                      <th className="p-4 text-right">Employer Contribution</th>
                      <th className="p-4 text-right">Total MLWF</th>
                      <th className="p-4">State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.mlwfJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-mono font-bold text-slate-700">
                          {row.account}
                        </td>
                        <td className="p-4 font-semibold text-slate-500">
                          {row.postingDate}
                        </td>
                        <td className="p-4 font-semibold text-slate-600">
                          {row.costCenter}
                        </td>
                        <td className="p-4 text-right font-semibold text-rose-600">
                          ₹{row.employeeMLWF}
                        </td>
                        <td className="p-4 text-right font-semibold text-slate-600">
                          ₹{row.employerMLWF}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          ₹{row.totalMLWF}
                        </td>
                        <td className="p-4 font-semibold text-slate-500">
                          {row.location}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeJVTab === "incomeTaxJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">TDS GL</th>
                      <th className="p-4">Posting Date</th>
                      <th className="p-4">Employee ID</th>
                      <th className="p-4">Employee Name</th>
                      <th className="p-4 text-right">Amount</th>
                      <th className="p-4">Narration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.incomeTaxJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-mono font-semibold text-slate-600">
                          {row.account}
                        </td>
                        <td className="p-4 font-semibold text-slate-500">
                          {row.postingDate}
                        </td>
                        <td className="p-4 font-bold text-slate-800">
                          {row.employeeCode}
                        </td>
                        <td className="p-4 font-semibold text-slate-700">
                          {row.employeeName}
                        </td>
                        <td className="p-4 text-right font-bold text-rose-600">
                          ₹{row.amount?.toLocaleString()}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeJVTab === "bonusJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">Bonus GL</th>
                      <th className="p-4">Posting Date</th>
                      <th className="p-4">Cost Center</th>
                      <th className="p-4 text-right">Amount</th>
                      <th className="p-4">Narration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.bonusJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-mono font-semibold text-slate-600">
                          {row.account}
                        </td>
                        <td className="p-4 font-semibold text-slate-500">
                          {row.postingDate}
                        </td>
                        <td className="p-4 font-bold text-slate-800">
                          {row.costCenter}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          ₹{row.amount?.toLocaleString()}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                      </tr>
                    ))}
                    {jvData.bonusJV.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="text-center p-12 text-slate-400 font-semibold"
                        >
                          No bonus postings for this period.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {activeJVTab === "netPayableJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">Salary Payable GL</th>
                      <th className="p-4">Posting Date</th>
                      <th className="p-4">Payment Bank Account</th>
                      <th className="p-4 text-right">Amount</th>
                      <th className="p-4">Narration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.netPayableJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-mono font-bold text-slate-700">
                          {row.account}
                        </td>
                        <td className="p-4 font-semibold text-slate-500">
                          {row.postingDate}
                        </td>
                        <td className="p-4 font-bold text-slate-700">
                          {row.bankAccount}
                        </td>
                        <td className="p-4 text-right font-black text-emerald-600 text-[15px]">
                          ₹{row.amount?.toLocaleString()}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeJVTab === "expensesReimbursementJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">Expense GL</th>
                      <th className="p-4">Posting Date</th>
                      <th className="p-4">Employee ID</th>
                      <th className="p-4 text-right">Amount</th>
                      <th className="p-4">Narration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.expensesReimbursementJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-mono font-semibold text-slate-600">
                          {row.account}
                        </td>
                        <td className="p-4 font-semibold text-slate-500">
                          {row.postingDate}
                        </td>
                        <td className="p-4 font-bold text-slate-800">
                          {row.employeeCode}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          ₹{row.amount?.toLocaleString()}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                      </tr>
                    ))}
                    {jvData.expensesReimbursementJV.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="text-center p-12 text-slate-400 font-semibold"
                        >
                          No reimbursement entries found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {activeJVTab === "FNFJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">FNF GL</th>
                      <th className="p-4">Posting Date</th>
                      <th className="p-4">Employee ID</th>
                      <th className="p-4 text-right">Settlement Amount</th>
                      <th className="p-4">Narration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.FNFJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-mono font-semibold text-slate-600">
                          {row.account}
                        </td>
                        <td className="p-4 font-semibold text-slate-500">
                          {row.postingDate}
                        </td>
                        <td className="p-4 font-bold text-slate-800">
                          {row.employeeCode}
                        </td>
                        <td className="p-4 text-right font-black text-slate-900">
                          ₹{row.settlementAmount?.toLocaleString()}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                      </tr>
                    ))}
                    {jvData.FNFJV.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="text-center p-12 text-slate-400 font-semibold"
                        >
                          No resignation full-and-final entries processed in
                          this period.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {activeJVTab === "overtimeJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">OT GL</th>
                      <th className="p-4">Posting Date</th>
                      <th className="p-4">Cost Center</th>
                      <th className="p-4 text-right">OT Amount</th>
                      <th className="p-4">Narration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.overtimeJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-mono font-semibold text-slate-600">
                          {row.account}
                        </td>
                        <td className="p-4 font-semibold text-slate-500">
                          {row.postingDate}
                        </td>
                        <td className="p-4 font-bold text-slate-800">
                          {row.costCenter}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          ₹{row.amount?.toLocaleString()}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeJVTab === "contractorPayrollJV" && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-4">Contractor GL</th>
                      <th className="p-4">Posting Date</th>
                      <th className="p-4">Vendor Code</th>
                      <th className="p-4 text-right">Amount</th>
                      <th className="p-4">Narration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70">
                    {jvData.contractorPayrollJV.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/20 transition-colors duration-150"
                      >
                        <td className="p-4 font-mono font-semibold text-slate-600">
                          {row.account}
                        </td>
                        <td className="p-4 font-semibold text-slate-500">
                          {row.postingDate}
                        </td>
                        <td className="p-4 font-bold text-slate-800">
                          {row.vendorCode}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          ₹{row.amount?.toLocaleString()}
                        </td>
                        <td className="p-4 text-slate-500 font-medium">
                          {row.text}
                        </td>
                      </tr>
                    ))}
                    {jvData.contractorPayrollJV.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="text-center p-12 text-slate-400 font-semibold"
                        >
                          No contractor payroll structures found for this
                          period.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* 4. PF ECR TAB */}
        {activeTab === "pf-ecr" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  PF Electronic Challan cum Return (ECR)
                </h2>
                <p className="text-slate-500 text-sm mt-0.5">
                  Monthly return for PF remittances.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    downloadECRXlsx(ecrData, `PF_ECR_${month}_${year}`)
                  }
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 shadow-md shadow-emerald-100 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <FileSpreadsheet size={18} />
                  Excel (.xlsx)
                </button>
                <button
                  onClick={() =>
                    downloadCSV(ecrData, `PF_ECR_${month}_${year}`)
                  }
                  className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl px-4 py-2.5 font-bold flex items-center gap-2 transition-all duration-200 cursor-pointer shadow-sm"
                >
                  <Download size={18} />
                  CSV
                </button>
                <button
                  onClick={() =>
                    downloadECRTxt(ecrData, `PF_ECR_${month}_${year}`)
                  }
                  className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 shadow-md shadow-indigo-100 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <ArrowDownToLine size={18} />
                  Download EPFO .txt
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.015)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="p-4 whitespace-nowrap">UAN</th>
                    <th className="p-4 whitespace-nowrap">Member Name</th>
                    <th className="p-4 whitespace-nowrap text-right">
                      Gross Wages
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      EPF Wages
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      EPS Wages
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      EDLI Wages
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      EPF Contrib (12%)
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      EPS Contrib (8.33%)
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      EPF/EPS Diff (3.67%)
                    </th>
                    <th className="p-4 whitespace-nowrap text-right">
                      NCP Days
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/70">
                  {ecrData.map((row, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-indigo-50/20 transition-colors duration-150"
                    >
                      <td className="p-4 font-mono font-bold text-slate-900">
                        {row.uan || "N/A"}
                      </td>
                      <td className="p-4 font-semibold text-slate-800">
                        {row.memberName}
                      </td>
                      <td className="p-4 text-right font-medium text-slate-500">
                        ₹{row.grossWages?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-bold text-slate-900">
                        ₹{row.epfWages?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-bold text-slate-900">
                        ₹{row.epsWages?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-bold text-slate-900">
                        ₹{row.edliWages?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-semibold text-emerald-600">
                        ₹{row.epfContribution?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-semibold text-emerald-600">
                        ₹{row.epsContribution?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-semibold text-indigo-600">
                        ₹{row.epfEpsDifference?.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-medium text-rose-600">
                        {row.ncpDays}
                      </td>
                    </tr>
                  ))}
                  {ecrData.length === 0 && (
                    <tr>
                      <td
                        colSpan={10}
                        className="text-center p-12 text-slate-400 font-semibold"
                      >
                        No payroll run with PF deduction found for this month.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. ESIC ECR TAB */}
        {activeTab === "esic-ecr" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  ESIC Electronic Challan cum Return (ECR)
                </h2>
                <p className="text-slate-500 text-sm mt-0.5">
                  Monthly return for ESIC remittances.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    downloadESICXlsx(esicEcrData, `ESIC_Monthly_Contribution_${month}_${year}`)
                  }
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 shadow-md shadow-emerald-100 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <FileSpreadsheet size={18} />
                  Download ESIC (.xlsx)
                </button>
                <button
                  onClick={() =>
                    downloadCSV(esicEcrData, `ESIC_ECR_${month}_${year}`)
                  }
                  className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl px-4 py-2.5 font-bold flex items-center gap-2 transition-all duration-200 cursor-pointer shadow-sm"
                >
                  <Download size={18} />
                  CSV
                </button>
                <button
                  onClick={() =>
                    downloadESICTxt(esicEcrData, `ESIC_ECR_${month}_${year}`)
                  }
                  className="bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 rounded-xl px-4 py-2.5 font-bold flex items-center gap-2 transition-all duration-200 cursor-pointer"
                >
                  <ArrowDownToLine size={18} />
                  .txt
                </button>
              </div>
            </div>

            {isDraftPayroll && esicEcrData.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
                Draft payroll – not finalised yet. Figures may change if payroll is re-run.
              </div>
            )}

            {esicEcrData.length > 0 && (() => {
              const s = esicEcrData.reduce(
                (a, r) => ({
                  wages: a.wages + (r.totalWages || 0),
                  ee: a.ee + (r.employeeContribution || 0),
                  er: a.er + (r.employerContribution || 0),
                }),
                { wages: 0, ee: 0, er: 0 },
              );
              const cards = [
                ["Employees Covered", esicEcrData.length.toLocaleString()],
                ["Total ESIC Wages", `₹${s.wages.toLocaleString()}`],
                ["Employee Share (0.75%)", `₹${s.ee.toLocaleString()}`],
                ["Employer Share (3.25%)", `₹${s.er.toLocaleString()}`],
                ["Total ESIC Payable", `₹${(s.ee + s.er).toLocaleString()}`],
              ];
              return (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {cards.map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                      <p className="text-xs font-semibold text-slate-500">{label}</p>
                      <p className="mt-1 text-lg font-black text-slate-900">{value}</p>
                    </div>
                  ))}
                </div>
              );
            })()}

            <div className="overflow-x-auto border border-slate-100 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.015)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-600 font-semibold">
                    <th className="p-4 rounded-tl-xl">IP Number</th>
                    <th className="p-4">IP Name</th>
                    <th className="p-4 text-right">No of Days</th>
                    <th className="p-4 text-right">Total Wages</th>
                    <th className="p-4 text-right">Employee 0.75%</th>
                    <th className="p-4 text-right">Employer 3.25%</th>
                    <th className="p-4 text-right">Total ESIC</th>
                    <th className="p-4 text-center">Reason Code</th>
                    <th className="p-4 rounded-tr-xl">Last Working Day</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {esicEcrData && esicEcrData.length > 0 ? (
                    esicEcrData.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="p-4 text-slate-900 font-medium">
                          {row.ipNumber || "-"}
                        </td>
                        <td className="p-4 text-slate-600">{row.ipName}</td>
                        <td className="p-4 text-right text-slate-600 font-mono">
                          {row.noOfDays}
                        </td>
                        <td className="p-4 text-right text-slate-900 font-medium font-mono">
                          ₹{row.totalWages?.toLocaleString()}
                        </td>
                        <td className="p-4 text-right text-rose-600 font-medium font-mono">
                          ₹{(row.employeeContribution || 0).toLocaleString()}
                        </td>
                        <td className="p-4 text-right text-indigo-600 font-medium font-mono">
                          ₹{(row.employerContribution || 0).toLocaleString()}
                        </td>
                        <td className="p-4 text-right text-slate-900 font-bold font-mono">
                          ₹{((row.employeeContribution || 0) + (row.employerContribution || 0)).toLocaleString()}
                        </td>
                        <td className="p-4 text-center text-slate-600 font-mono">
                          {row.reasonCode}
                        </td>
                        <td className="p-4 text-slate-600">
                          {row.lastWorkingDay || "-"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={9}
                        className="text-center p-12 text-slate-400 font-semibold"
                      >
                        No payroll run with ESIC deduction found for this month.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. PT ECR TAB */}
        {activeTab === "pt-ecr" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  Professional Tax Return
                </h2>
                <p className="text-slate-500 text-sm mt-0.5">
                  Monthly return for PT remittances.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    downloadCSV(ptEcrData, `PT_ECR_${month}_${year}`)
                  }
                  className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 transition-all duration-200 cursor-pointer shadow-sm"
                >
                  <Download size={18} />
                  Export CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.015)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-600 font-semibold">
                    <th className="p-4 rounded-tl-xl">Employee Code</th>
                    <th className="p-4">Employee Name</th>
                    <th className="p-4 text-right">Gross Wages</th>
                    <th className="p-4 text-right rounded-tr-xl">PT Deducted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ptEcrData && ptEcrData.length > 0 ? (
                    ptEcrData.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="p-4 text-slate-900 font-medium">
                          {row.employeeCode || "-"}
                        </td>
                        <td className="p-4 text-slate-600">{row.employeeName}</td>
                        <td className="p-4 text-right text-slate-600 font-mono">
                          ₹{row.grossWages?.toLocaleString()}
                        </td>
                        <td className="p-4 text-right text-slate-900 font-medium font-mono">
                          ₹{row.ptDeducted?.toLocaleString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center p-12 text-slate-400 font-semibold"
                      >
                        No PT deductions found for this period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
