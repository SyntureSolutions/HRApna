"use client";
import { useState, useEffect } from "react";
import {
  Download,
  ArrowLeft,
  Printer,
  FileText,
  Calendar,
  User,
  CreditCard,
  IndianRupee,
  CheckCircle,
  Clock,
  AlertCircle,
  Mail,
  Phone,
  IdCard,
  Receipt,
  Loader2,
} from "lucide-react";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import toast, { Toaster } from "react-hot-toast";
import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";
import { generatePayslipPDF } from "@/lib/utils/payslipPdfGenerator";

export default function PayslipView({ payslipId }) {
  const [payslip, setPayslip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  useEffect(() => {
    if (payslipId) {
      fetchPayslip();
    }
  }, [payslipId]);

  const fetchPayslip = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/payroll/payslip/${payslipId}`);
      if (response.ok) {
        const payslipData = await response.json();
        setPayslip(payslipData);
      } else {
        toast.error("Failed to load payslip data");
      }
    } catch (error) {
      console.error("Error fetching payslip:", error);
      toast.error("Error loading payslip data");
    } finally {
      setLoading(false);
    }
  };

  const wrapText = (text, maxWidth, font, fontSize) => {
    const words = text.split(" ");
    const lines = [];
    let currentLine = "";

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const width = font.widthOfTextAtSize(testLine, fontSize);
      if (width <= maxWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  };

  // ================== FORMATTERS ==================
  const fmtInt = (v = 0) => Number(v || 0).toFixed(0);
  const fmtMoney = (v = 0) => Number(v || 0).toFixed(2);
  const fmtHours = (v = 0) => Number(v || 0).toFixed(1);

  const TEXT_FONT = "helvetica";
  const NUMBER_FONT = "courier";

  // ================== SINGLE PAYSLIP PDF ==================
  const handleDownloadPDF = (payslip) => {
    try {
      generatePayslipPDF(payslip, payslip.employee);
      toast.success("Payslip PDF downloaded successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF");
    }
  };

  // Helper safety check for strings
  const pursueString = (str) => (str ? String(str) : "N/A");


  const handlePrint = () => {
    window.print();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const formatCurrencyForPDF = (amount) => {
    return `INR ${new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount || 0)}`;
  };

  const formatDate = (date) => {
    return date
      ? new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      : "N/A";
  };

  const getMonthName = (monthNumber) => {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];
    return months[(monthNumber || 1) - 1] || "Unknown";
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      Draft: { color: "bg-slate-50 text-slate-700 border-slate-200", icon: Clock },
      Generated: { color: "bg-slate-50 text-blue-700 border-blue-200", icon: FileText },
      Final: { color: "bg-blue-50 text-blue-700 border-blue-200", icon: FileText },
      Approved: { color: "bg-green-50 text-green-700 border-green-200", icon: CheckCircle },
      Paid: { color: "bg-purple-50 text-purple-700 border-purple-200", icon: CreditCard },
      Failed: { color: "bg-red-50 text-red-700 border-red-200", icon: AlertCircle },
    };

    const { color, icon: Icon } = statusConfig[status] || statusConfig.Generated;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium border ${color}`}>
        <Icon className="w-4 h-4" />
        {status === 'Generated' ? 'Final' : (status || "Unknown")}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <Loader2 className="w-8 h-8 animate-spin text-yellow-500" />
          <span className="text-slate-600 font-medium">Loading payslip...</span>
        </div>
      </div>
    );
  }

  if (!payslip) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <FileText className="w-8 h-8 text-slate-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Payslip Not Found</h2>
          <p className="text-slate-600 mb-6">The requested payslip could not be found.</p>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Payslips
          </button>
        </div>
      </div>
    );
  }

  // Use exact database values to prevent UI recalculation mismatch
  const displayTotalEarnings = payslip.grossSalary || 0;
  const totalDeductions = payslip.totalDeductions || 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Toaster />
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.history.back()}
                className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <Receipt className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 mb-1">Payslip</h1>
                  <p className="text-slate-600">{payslip.payslipId}</p>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleDownloadPDF(payslip)}
                disabled={generatingPdf}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generatingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Download PDF
                  </>
                )}
              </button>
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors font-medium"
              >
                <Printer className="w-4 h-4" />
                Print
              </button>
            </div>
          </div>
        </div>

        {/* Payslip Document */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm print:shadow-none">
          {/* Document Header */}
          <div className="border-b border-slate-200 p-6">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{payslip.organizationName || "Unknown Organization"}</h2>
                  </div>
                </div>
                <p className="text-slate-600 font-medium">
                  Payslip for {getMonthName(payslip.month)} {payslip.year}
                </p>
              </div>
              <div className="text-right">
                <div className="space-y-2">
                  <p className="text-sm text-slate-600">
                    Payslip ID: <span className="font-medium">{payslip.payslipId}</span>
                  </p>
                  <p className="text-sm text-slate-600">
                    Generated on: <span className="font-medium">{formatDate(payslip.createdAt)}</span>
                  </p>
                  {getStatusBadge(payslip.status)}
                </div>
              </div>
            </div>
          </div>

          {/* Employee Information */}
          <div className="p-6 border-b border-slate-200">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Employee Information</h3>
                {(() => {
                  const emp = (payslip.employee && typeof payslip.employee === 'object') ? payslip.employee : {};
                  const fullName = (`${emp.personalDetails?.firstName || ''} ${emp.personalDetails?.lastName || ''}`.trim()) || payslip.employeeName || emp.name || 'N/A';
                  const empId = emp.employeeId || payslip.employeeId || 'N/A';
                  const email = emp.personalDetails?.email || payslip.email || 'N/A';
                  const phone = emp.personalDetails?.phone || payslip.phone || 'N/A';
                  const deptDesig = `${emp.jobDetails?.department || payslip.department || 'N/A'} - ${emp.jobDetails?.designation || payslip.designation || 'N/A'}`;
                  return (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <User className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-900 font-medium">{fullName}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <IdCard className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600">ID: {empId}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600">{email}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600">{phone}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <IdCard className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600">{deptDesig}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Payment Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-600">
                      Payment Month: {getMonthName(payslip.month)} {payslip.year}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-600">Payment Method: {payslip.paymentMethod || "Bank Transfer"}</span>
                  </div>
                  {payslip.paymentDate && (
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-600">Payment Date: {formatDate(payslip.paymentDate)}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <span className="text-slate-600">Bank: {payslip.employee?.salaryDetails?.bankAccount?.bankName || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <IdCard className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-600">
                      Account: ••••{payslip.employee?.salaryDetails?.bankAccount?.accountNumber?.slice(-4) || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Salary Breakdown */}
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 mb-6">Salary Breakdown</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white rounded-lg p-4 border border-slate-200">
                <h4 className="font-semibold text-slate-800 mb-3">Earnings</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">
                      {payslip.salaryType === "perday" ? "Daily Rate" : "Basic Salary"}
                    </span>
                    <span className="font-medium text-slate-900">{formatCurrency(payslip.basicSalary)}</span>
                  </div>
                  {payslip.salaryType === "perday" && (
                    <div className="flex justify-between items-center mt-1 pl-4 border-l-2 border-slate-100">
                      <span className="text-sm text-slate-500">
                        Working Pay ({payslip.presentDays} days)
                      </span>
                      <span className="font-medium text-slate-700">
                        {formatCurrency((payslip.basicSalary || 0) * (payslip.presentDays || 0))}
                      </span>
                    </div>
                  )}
                  {payslip.earnings?.map((earning, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-slate-600">{earning.type || "Unknown"}</span>
                      <span className="font-medium text-slate-900">{formatCurrency(earning.amount)}</span>
                    </div>
                  ))}
                  {payslip.overtimeAmount > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">Overtime ({parseFloat(payslip.overtimeHours || 0).toFixed(1)} hours)</span>
                      <span className="font-medium text-slate-900">{formatCurrency(payslip.overtimeAmount)}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-300 pt-2 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-800">Total Earnings</span>
                      <span className="font-bold text-slate-800">{formatCurrency(displayTotalEarnings)}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-4 border border-slate-200">
                <h4 className="font-semibold text-slate-800 mb-3">Deductions</h4>
                <div className="space-y-2">
                  {payslip.deductions?.length ? (
                    payslip.deductions.map((deduction, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <span className="text-slate-600">{deduction.type || "Unknown"}</span>
                        <span className="font-medium text-slate-900">-{formatCurrency(deduction.amount)}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">No Deductions</span>
                      <span className="font-medium text-slate-900">₹0</span>
                    </div>
                  )}
                  <div className="border-t border-slate-300 pt-2 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-800">Total Deductions</span>
                      <span className="font-bold text-slate-800">-{formatCurrency(
                        (payslip.deductions || []).reduce((sum, d) => sum + (d.amount || 0), 0)
                      )}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Net Salary */}
          <div className="p-6 border-b border-slate-200">
            <div className="bg-white border border-slate-200 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-1">Net Salary Payable</h4>
                  <p className="text-slate-600 text-sm">Amount transferred to bank account</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-slate-900">{formatCurrency(payslip.netSalary)}</p>
                  <p className="text-sm text-slate-600 mt-1">
                    <span className="font-medium">In words:</span> {amountToWords(payslip.netSalary)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Attendance Summary */}
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Attendance Summary</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-white rounded-lg border border-slate-200">
                <p className="text-sm text-slate-600 mb-1">Working Days</p>
                <p className="text-lg font-bold text-slate-800">{payslip.workingDays || 0}</p>
              </div>
              <div className="text-center p-3 bg-white rounded-lg border border-slate-200">
                <p className="text-sm text-slate-600 mb-1">Present Days</p>
                <p className="text-lg font-bold text-slate-800">{payslip.presentDays || 0}</p>
              </div>
              <div className="text-center p-3 bg-white rounded-lg border border-slate-200">
                <p className="text-sm text-slate-600 mb-1">Leave Days</p>
                <p className="text-lg font-bold text-slate-800">{payslip.leaveDays || 0}</p>
              </div>
              <div className="text-center p-3 bg-white rounded-lg border border-slate-200">
                <p className="text-sm text-slate-600 mb-1">Overtime Hours</p>
                <p className="text-lg font-bold text-slate-800">{parseFloat(payslip.overtimeHours || 0).toFixed(1)}</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-slate-900 mb-2">Notes</h4>
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <p className="text-sm text-slate-600">
                    {payslip.notes || "This is a computer-generated payslip and does not require signature."}
                  </p>
                </div>
              </div>
              <div className="flex justify-end">
                <div className="text-center">
                  <div className="w-32 h-12 border-b border-slate-300 mb-2"></div>
                  <p className="text-sm font-semibold text-slate-900">Authorized Signatory</p>
                  <p className="text-xs text-slate-500">{payslip.organizationName || "Unknown"} HR Department</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function amountToWords(amount) {
  if (amount === 0) return "Zero Rupees";

  const units = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
  const teens = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "Ten", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  function convertLessThanOneThousand(number) {
    let result = "";

    if (number >= 100) {
      result += units[Math.floor(number / 100)] + " Hundred ";
      number %= 100;
    }

    if (number >= 20) {
      result += tens[Math.floor(number / 10)] + " ";
      number %= 10;
    } else if (number >= 10) {
      result += teens[number - 10] + " ";
      number = 0;
    }

    if (number > 0) {
      result += units[number] + " ";
    }

    return result.trim();
  }

  let words = "";
  let num = Math.floor(amount || 0);

  if (num >= 10000000) {
    words += convertLessThanOneThousand(Math.floor(num / 10000000)) + " Crore ";
    num %= 10000000;
  }

  if (num >= 100000) {
    words += convertLessThanOneThousand(Math.floor(num / 100000)) + " Lakh ";
    num %= 100000;
  }

  if (num >= 1000) {
    words += convertLessThanOneThousand(Math.floor(num / 1000)) + " Thousand ";
    num %= 1000;
  }

  if (num > 0) {
    words += convertLessThanOneThousand(num);
  }

  words = words.trim() + " Rupees";

  const paise = Math.round(((amount || 0) - Math.floor(amount || 0)) * 100);
  if (paise > 0) {
    words += " and " + convertLessThanOneThousand(paise) + " Paise";
  }

  return words;
}