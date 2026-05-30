"use client";

import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Filter, 
  Calendar,
  Building,
  Briefcase,
  ChevronDown
} from 'lucide-react';
import * as XLSX from "xlsx";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

// Mock Data for Various JVs
const mockSalaryJV = [
  { account: "60000", date: "28-02-2026", cc: "32810205", amount: "16000", text: "BASIC FOR FEB-26 - 32810205", location: "OTHERS" }
];

const mockGratuityJV = [
  { cc: "32810205", amount: "770", gl1: "500120", gl2: "210450", gl3: "—", text: "Gratuity FOR Feb-26 CC-32810205", location: "Pune" }
];

const mockLeaveSalaryJV = [
  { cc: "32810205", amount: "1597", gl1: "500210", gl2: "210470", gl3: "—", text: "Leave Salary FOR Feb-26 CC-32810205", location: "Others" }
];

const mockPfJV = [
  { account: "210300", date: "28-02-2026", cc: "32810205", empPf: "1800", employerPf: "1800", total: "3600", text: "PF FOR FEB-26", location: "Pune" }
];

const mockEsicJV = [
  { account: "210350", date: "28-02-2026", cc: "32810205", empEsic: "135", employerEsic: "585", total: "720", text: "ESIC FOR FEB-26", location: "Pune" }
];

const mockMlwfJV = [
  { account: "210600", date: "30-06-2026", cc: "32810205", empMlwf: "12", employerMlwf: "36", total: "48", text: "MLWF FOR JUN-26", location: "Maharashtra" }
];

const mockIncomeTaxJV = [
  { account: "210500", date: "28-02-2026", empId: "10000040", empName: "Manohar Gaikwad", amount: "19303", text: "TDS FOR FEB-26", location: "Pune" }
];

const mockBonusJV = [
  { account: "500450", date: "31-03-2026", cc: "32810205", amount: "430570", text: "BONUS FOR FY-2026", location: "Pune" }
];

const mockNetPayableJV = [
  { account: "210100", date: "28-02-2026", bank: "HDFC Payroll", amount: "4500000", text: "NET SALARY FEB-26", location: "Head Office" }
];

const mockReimbursementJV = [
  { account: "500800", date: "28-02-2026", empId: "10000140", amount: "5000", text: "TRAVEL REIMBURSEMENT", location: "Pune" }
];

const mockFnfJV = [
  { account: "500900", date: "28-02-2026", empId: "10000120", amount: "85000", text: "FULL & FINAL SETTLEMENT", location: "Pune" }
];

const mockOvertimeJV = [
  { account: "500300", date: "28-02-2026", cc: "32810205", amount: "15000", text: "OVERTIME FOR FEB-26", location: "Pune" }
];

const mockContractorJV = [
  { account: "500700", date: "28-02-2026", vendor: "V-9021", amount: "125000", text: "CONTRACT LABOUR SALARY", location: "Pune" }
];

export default function JVReportsPage() {
  const [activeMainTab, setActiveMainTab] = useState("pay_reconciliation");

  const handleDownloadExcel = () => {
    // 1. Pay Reconciliation Data
    const payReconciliationData = [
      { EMP_CODE: "EMP001", EMP_NAME: "Rahul Patil", DEPT_NAME: "IT", DESIG_NAME: "Software Engineer", COSTCENTER_NAME: "32810205", LOCATION_NAME: "Pune", BASIC_AMT: 25000, HRA_AMT: 12500, CONVEYANCE_AMT: 1600, MEDICAL_AMT: 1250, SPECIAL_ALLOW_AMT: 8000, FUEL_AMT: 2000, EDUCATION_ALLOW_AMT: 1000, PERSONAL_ALLOW_AMT: 1500, LTA_AMT: 2500, BONUS_AMT: 5000, LEAVE_ENCASHMENT_AMT: 2000, P4P_AMT: 3000, MISC_EARNINGS_AMT: 1000, GROSS_INCOME_AMT: 65350, PF: 1800, PT: 200, INCOME_TAX: 2900, TOTAL_DEDUCTIONS_AMT: 4900, NET_PAY_AMT: 60450 },
      { EMP_CODE: "EMP002", EMP_NAME: "Priya Sharma", DEPT_NAME: "HR", DESIG_NAME: "HR Executive", COSTCENTER_NAME: "32810206", LOCATION_NAME: "Pune", BASIC_AMT: 22000, HRA_AMT: 11000, CONVEYANCE_AMT: 1600, MEDICAL_AMT: 1250, SPECIAL_ALLOW_AMT: 7000, FUEL_AMT: 1500, EDUCATION_ALLOW_AMT: 1000, PERSONAL_ALLOW_AMT: 1000, LTA_AMT: 2000, BONUS_AMT: 3000, LEAVE_ENCASHMENT_AMT: 1000, P4P_AMT: 2000, MISC_EARNINGS_AMT: 500, GROSS_INCOME_AMT: 53850, PF: 1800, PT: 200, INCOME_TAX: 1200, TOTAL_DEDUCTIONS_AMT: 3200, NET_PAY_AMT: 50650 },
      { EMP_CODE: "EMP003", EMP_NAME: "Amit Joshi", DEPT_NAME: "Finance", DESIG_NAME: "Accountant", COSTCENTER_NAME: "32810207", LOCATION_NAME: "Mumbai", BASIC_AMT: 30000, HRA_AMT: 15000, CONVEYANCE_AMT: 1600, MEDICAL_AMT: 1250, SPECIAL_ALLOW_AMT: 9000, FUEL_AMT: 2500, EDUCATION_ALLOW_AMT: 1000, PERSONAL_ALLOW_AMT: 2000, LTA_AMT: 3000, BONUS_AMT: 6000, LEAVE_ENCASHMENT_AMT: 2500, P4P_AMT: 4000, MISC_EARNINGS_AMT: 1500, GROSS_INCOME_AMT: 78350, PF: 1800, PT: 200, INCOME_TAX: 4500, TOTAL_DEDUCTIONS_AMT: 6500, NET_PAY_AMT: 71850 },
      { EMP_CODE: "EMP004", EMP_NAME: "Sneha Kulkarni", DEPT_NAME: "Sales", DESIG_NAME: "Sales Executive", COSTCENTER_NAME: "32810208", LOCATION_NAME: "Nashik", BASIC_AMT: 28000, HRA_AMT: 14000, CONVEYANCE_AMT: 1600, MEDICAL_AMT: 1250, SPECIAL_ALLOW_AMT: 8500, FUEL_AMT: 2000, EDUCATION_ALLOW_AMT: 1000, PERSONAL_ALLOW_AMT: 1500, LTA_AMT: 2500, BONUS_AMT: 4000, LEAVE_ENCASHMENT_AMT: 1500, P4P_AMT: 3500, MISC_EARNINGS_AMT: 1000, GROSS_INCOME_AMT: 68850, PF: 1800, PT: 200, INCOME_TAX: 3000, TOTAL_DEDUCTIONS_AMT: 5000, NET_PAY_AMT: 63850 },
      { EMP_CODE: "EMP005", EMP_NAME: "Rohit Deshmukh", DEPT_NAME: "Operations", DESIG_NAME: "Operations Executive", COSTCENTER_NAME: "32810209", LOCATION_NAME: "Nagpur", BASIC_AMT: 20000, HRA_AMT: 10000, CONVEYANCE_AMT: 1600, MEDICAL_AMT: 1250, SPECIAL_ALLOW_AMT: 6000, FUEL_AMT: 1500, EDUCATION_ALLOW_AMT: 1000, PERSONAL_ALLOW_AMT: 1000, LTA_AMT: 2000, BONUS_AMT: 2000, LEAVE_ENCASHMENT_AMT: 1000, P4P_AMT: 1500, MISC_EARNINGS_AMT: 500, GROSS_INCOME_AMT: 48350, PF: 1800, PT: 200, INCOME_TAX: 500, TOTAL_DEDUCTIONS_AMT: 2500, NET_PAY_AMT: 45850 },
    ];

    // 2. Additional Master Data
    const masterData = [
      { EMP_CODE: "EMP001", DOB: "15-08-1998", DOJ: "01-04-2024", GENDER: "Male", BANK_NAME: "HDFC Bank", IFSC_CODE: "HDFC0001234", PAN_NO: "ABCDE1234F", UAN_NO: "100123456789" },
      { EMP_CODE: "EMP002", DOB: "12-03-1999", DOJ: "15-05-2024", GENDER: "Female", BANK_NAME: "ICICI Bank", IFSC_CODE: "ICIC0005678", PAN_NO: "FGHIJ5678K", UAN_NO: "100223456789" },
      { EMP_CODE: "EMP003", DOB: "22-11-1997", DOJ: "01-02-2023", GENDER: "Male", BANK_NAME: "SBI", IFSC_CODE: "SBIN0001111", PAN_NO: "KLMNO1111P", UAN_NO: "100323456789" },
      { EMP_CODE: "EMP004", DOB: "08-06-2000", DOJ: "01-07-2024", GENDER: "Female", BANK_NAME: "Axis Bank", IFSC_CODE: "UTIB0002222", PAN_NO: "PQRST2222R", UAN_NO: "100423456789" },
      { EMP_CODE: "EMP005", DOB: "19-01-1998", DOJ: "15-03-2024", GENDER: "Male", BANK_NAME: "HDFC Bank", IFSC_CODE: "HDFC0003333", PAN_NO: "UVWXY3333Z", UAN_NO: "100523456789" },
    ];

    // 3. Sample Salary JV Entries
    const salaryJVData = [
      { Account: "600001", "Posting Date": "31-05-2026", "Cost Center": "32810205", Amount: 25000, "Line Text": "BASIC FOR MAY-26", Location: "Pune" },
      { Account: "600001", "Posting Date": "31-05-2026", "Cost Center": "32810206", Amount: 22000, "Line Text": "BASIC FOR MAY-26", Location: "Pune" },
      { Account: "600001", "Posting Date": "31-05-2026", "Cost Center": "32810207", Amount: 30000, "Line Text": "BASIC FOR MAY-26", Location: "Mumbai" },
      { Account: "600001", "Posting Date": "31-05-2026", "Cost Center": "32810208", Amount: 28000, "Line Text": "BASIC FOR MAY-26", Location: "Nashik" },
      { Account: "600001", "Posting Date": "31-05-2026", "Cost Center": "32810209", Amount: 20000, "Line Text": "BASIC FOR MAY-26", Location: "Nagpur" },
    ];

    // 4. Sample PF JV
    const pfJVData = [
      { Account: "210300", "Cost Center": "32810205", "Employee PF": 1800, "Employer PF": 1800, "Total PF": 3600 },
      { Account: "210300", "Cost Center": "32810206", "Employee PF": 1800, "Employer PF": 1800, "Total PF": 3600 },
      { Account: "210300", "Cost Center": "32810207", "Employee PF": 1800, "Employer PF": 1800, "Total PF": 3600 },
      { Account: "210300", "Cost Center": "32810208", "Employee PF": 1800, "Employer PF": 1800, "Total PF": 3600 },
      { Account: "210300", "Cost Center": "32810209", "Employee PF": 1800, "Employer PF": 1800, "Total PF": 3600 },
    ];

    // 5. Sample Income Tax JV
    const taxJVData = [
      { "Employee Code": "EMP001", "Employee Name": "Rahul Patil", Account: "210500", Amount: 2900 },
      { "Employee Code": "EMP002", "Employee Name": "Priya Sharma", Account: "210500", Amount: 1200 },
      { "Employee Code": "EMP003", "Employee Name": "Amit Joshi", Account: "210500", Amount: 4500 },
      { "Employee Code": "EMP004", "Employee Name": "Sneha Kulkarni", Account: "210500", Amount: 3000 },
      { "Employee Code": "EMP005", "Employee Name": "Rohit Deshmukh", Account: "210500", Amount: 500 },
    ];

    // 6. Net Salary Payable JV Summary
    const netSalaryJVData = [
      { Account: "210100", "Posting Date": "31-05-2026", Amount: 60450 },
      { Account: "210100", "Posting Date": "31-05-2026", Amount: 50650 },
      { Account: "210100", "Posting Date": "31-05-2026", Amount: 71850 },
      { Account: "210100", "Posting Date": "31-05-2026", Amount: 63850 },
      { Account: "210100", "Posting Date": "31-05-2026", Amount: 45850 },
      { Account: "", "Posting Date": "Total Net Salary", Amount: 292650 },
    ];

    // Create workbook and worksheets
    const wb = XLSX.utils.book_new();
    
    const ws1 = XLSX.utils.json_to_sheet(payReconciliationData);
    const ws2 = XLSX.utils.json_to_sheet(masterData);
    const ws3 = XLSX.utils.json_to_sheet(salaryJVData);
    const ws4 = XLSX.utils.json_to_sheet(pfJVData);
    const ws5 = XLSX.utils.json_to_sheet(taxJVData);
    const ws6 = XLSX.utils.json_to_sheet(netSalaryJVData);

    XLSX.utils.book_append_sheet(wb, ws1, "Pay Reconciliation");
    XLSX.utils.book_append_sheet(wb, ws2, "Master Data");
    XLSX.utils.book_append_sheet(wb, ws3, "Salary JV");
    XLSX.utils.book_append_sheet(wb, ws4, "PF JV");
    XLSX.utils.book_append_sheet(wb, ws5, "Income Tax JV");
    XLSX.utils.book_append_sheet(wb, ws6, "Net Salary JV");

    // Generate Excel file and trigger download
    XLSX.writeFile(wb, "JV_Report_Synture_Solution_May_2026.xlsx");
  };

  // Helper for generating standard JV Tables
  const JVTable = ({ columns, data, title }) => (
    <Card className="mb-6 shadow-sm border-slate-200">
      <CardHeader className="bg-slate-50 border-b border-slate-200 pb-4">
        <CardTitle className="text-lg font-bold text-slate-800">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-100">
              <TableRow>
                {columns.map((col, idx) => (
                  <TableHead key={idx} className="font-semibold text-slate-700 whitespace-nowrap">{col.header}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row, idx) => (
                <TableRow key={idx} className="hover:bg-slate-50 transition-colors">
                  {columns.map((col, cIdx) => (
                    <TableCell key={cIdx} className="font-medium text-slate-600 whitespace-nowrap">{row[col.key]}</TableCell>
                  ))}
                </TableRow>
              ))}
              {data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={columns.length} className="text-center py-8 text-slate-500">
                    No records found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Journal Voucher (JV) Reports</h1>
          <p className="text-sm text-slate-500 mt-1">View, analyze and export payroll reconciliation and accounting JVs.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="flex items-center gap-2 border-slate-200 text-slate-600 hover:bg-slate-50">
            <Filter className="w-4 h-4" /> Filter
          </Button>
          <Button onClick={handleDownloadExcel} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200">
            <Download className="w-4 h-4" /> Export Excel
          </Button>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="pay_reconciliation" className="w-full" onValueChange={setActiveMainTab}>
        <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm mb-6 inline-flex w-full overflow-x-auto no-scrollbar">
          <TabsList className="bg-transparent gap-2 h-auto">
            <TabsTrigger 
              value="pay_reconciliation" 
              className="px-4 py-2.5 rounded-lg data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 data-[state=active]:font-semibold transition-all whitespace-nowrap"
            >
              <FileText className="w-4 h-4 mr-2 inline-block" /> Pay Reconciliation
            </TabsTrigger>
            <TabsTrigger 
              value="pay_register" 
              className="px-4 py-2.5 rounded-lg data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 data-[state=active]:font-semibold transition-all whitespace-nowrap"
            >
              <FileText className="w-4 h-4 mr-2 inline-block" /> Pay Register JV
            </TabsTrigger>
            <TabsTrigger 
              value="salary_jv" 
              className="px-4 py-2.5 rounded-lg data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 data-[state=active]:font-semibold transition-all whitespace-nowrap"
            >
              <Briefcase className="w-4 h-4 mr-2 inline-block" /> Salary & Payments
            </TabsTrigger>
            <TabsTrigger 
              value="statutory_jv" 
              className="px-4 py-2.5 rounded-lg data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 data-[state=active]:font-semibold transition-all whitespace-nowrap"
            >
              <Building className="w-4 h-4 mr-2 inline-block" /> Statutory & Tax JVs
            </TabsTrigger>
            <TabsTrigger 
              value="other_jv" 
              className="px-4 py-2.5 rounded-lg data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 data-[state=active]:font-semibold transition-all whitespace-nowrap"
            >
              <FileText className="w-4 h-4 mr-2 inline-block" /> Other JVs
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab Content: Pay Reconciliation */}
        <TabsContent value="pay_reconciliation" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="bg-white border-b border-slate-100 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold text-slate-800">Pay Reconciliation JV (144 Fields Preview)</CardTitle>
                <CardDescription>Comprehensive view containing Employee Master, Earnings, Deductions, and Tax details.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto max-w-full">
                <Table className="w-[3000px] border-collapse">
                  <TableHeader className="bg-slate-100 sticky top-0">
                    <TableRow>
                      {/* Section 1: Employee Master */}
                      <TableHead className="border-x border-slate-200 bg-indigo-50 text-indigo-700 font-bold" colSpan={5}>Employee Master Details</TableHead>
                      {/* Section 2: Salary Earnings */}
                      <TableHead className="border-x border-slate-200 bg-emerald-50 text-emerald-700 font-bold" colSpan={4}>Salary Earnings (Ledger Mapping)</TableHead>
                      {/* Section 4: Income Summary */}
                      <TableHead className="border-x border-slate-200 bg-blue-50 text-blue-700 font-bold" colSpan={1}>Income Summary</TableHead>
                      {/* Section 12: Deduction Summary */}
                      <TableHead className="border-x border-slate-200 bg-rose-50 text-rose-700 font-bold" colSpan={2}>Deduction Summary</TableHead>
                      {/* Section 13: Tax Calculation */}
                      <TableHead className="border-x border-slate-200 bg-amber-50 text-amber-700 font-bold" colSpan={2}>Tax Calculation</TableHead>
                      {/* Section 14: Remaining Summary */}
                      <TableHead className="border-x border-slate-200 bg-purple-50 text-purple-700 font-bold" colSpan={3}>Remaining Summary</TableHead>
                    </TableRow>
                    <TableRow className="bg-slate-50">
                      {/* Employee Master Columns */}
                      <TableHead className="border-r border-slate-200">EMP_CODE</TableHead>
                      <TableHead className="border-r border-slate-200">EMP_NAME</TableHead>
                      <TableHead className="border-r border-slate-200">DEPT_NAME</TableHead>
                      <TableHead className="border-r border-slate-200">LOCATION_NAME</TableHead>
                      <TableHead className="border-r border-slate-200">PAN_NO</TableHead>
                      
                      {/* Salary Earnings Columns */}
                      <TableHead className="border-r border-slate-200">BASIC_AMT</TableHead>
                      <TableHead className="border-r border-slate-200">HRA_AMT</TableHead>
                      <TableHead className="border-r border-slate-200">CONVEYANCE_AMT</TableHead>
                      <TableHead className="border-r border-slate-200">SPECIAL_ALLOW_AMT</TableHead>

                      {/* Income Summary Columns */}
                      <TableHead className="border-r border-slate-200">GROSS_INCOME_AMT</TableHead>

                      {/* Deduction Summary */}
                      <TableHead className="border-r border-slate-200">DEDUCTION_VIA_B_AMT</TableHead>
                      <TableHead className="border-r border-slate-200">TOTAL_DEDUCTION_VIA_AMT</TableHead>

                      {/* Tax Calculation */}
                      <TableHead className="border-r border-slate-200">TAXABLE_INCOME_AMT</TableHead>
                      <TableHead className="border-r border-slate-200">NET_TAX_AMT</TableHead>

                      {/* Remaining Summary */}
                      <TableHead className="border-r border-slate-200">TOTAL_EARNINGS_AMT</TableHead>
                      <TableHead className="border-r border-slate-200">TOTAL_DEDUCTIONS_AMT</TableHead>
                      <TableHead className="border-r border-slate-200">NET_PAY_AMT</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {/* Mock Data Row 1 */}
                    <TableRow className="hover:bg-slate-50">
                      <TableCell className="border-r border-slate-200 font-medium">10000040</TableCell>
                      <TableCell className="border-r border-slate-200">Manohar Gaikwad</TableCell>
                      <TableCell className="border-r border-slate-200">Engineering</TableCell>
                      <TableCell className="border-r border-slate-200">Pune</TableCell>
                      <TableCell className="border-r border-slate-200">ABCDE1234F</TableCell>
                      
                      <TableCell className="border-r border-slate-200">16,000.00</TableCell>
                      <TableCell className="border-r border-slate-200">8,000.00</TableCell>
                      <TableCell className="border-r border-slate-200">2,000.00</TableCell>
                      <TableCell className="border-r border-slate-200">4,000.00</TableCell>

                      <TableCell className="border-r border-slate-200 font-semibold bg-blue-50/30">30,000.00</TableCell>
                      
                      <TableCell className="border-r border-slate-200">1,800.00</TableCell>
                      <TableCell className="border-r border-slate-200">2,500.00</TableCell>

                      <TableCell className="border-r border-slate-200">27,500.00</TableCell>
                      <TableCell className="border-r border-slate-200">0.00</TableCell>

                      <TableCell className="border-r border-slate-200 text-emerald-600 font-medium">30,000.00</TableCell>
                      <TableCell className="border-r border-slate-200 text-rose-600 font-medium">2,500.00</TableCell>
                      <TableCell className="border-r border-slate-200 text-indigo-600 font-bold">27,500.00</TableCell>
                    </TableRow>
                    {/* Mock Data Row 2 */}
                    <TableRow className="hover:bg-slate-50">
                      <TableCell className="border-r border-slate-200 font-medium">10000120</TableCell>
                      <TableCell className="border-r border-slate-200">Priya Sharma</TableCell>
                      <TableCell className="border-r border-slate-200">Sales</TableCell>
                      <TableCell className="border-r border-slate-200">Mumbai</TableCell>
                      <TableCell className="border-r border-slate-200">XYZDE5678G</TableCell>
                      
                      <TableCell className="border-r border-slate-200">25,000.00</TableCell>
                      <TableCell className="border-r border-slate-200">12,500.00</TableCell>
                      <TableCell className="border-r border-slate-200">3,000.00</TableCell>
                      <TableCell className="border-r border-slate-200">10,000.00</TableCell>

                      <TableCell className="border-r border-slate-200 font-semibold bg-blue-50/30">50,500.00</TableCell>
                      
                      <TableCell className="border-r border-slate-200">2,500.00</TableCell>
                      <TableCell className="border-r border-slate-200">12,000.00</TableCell>

                      <TableCell className="border-r border-slate-200">38,500.00</TableCell>
                      <TableCell className="border-r border-slate-200">1,200.00</TableCell>

                      <TableCell className="border-r border-slate-200 text-emerald-600 font-medium">50,500.00</TableCell>
                      <TableCell className="border-r border-slate-200 text-rose-600 font-medium">13,200.00</TableCell>
                      <TableCell className="border-r border-slate-200 text-indigo-600 font-bold">37,300.00</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              <div className="p-4 text-center text-sm text-slate-500 bg-slate-50 border-t border-slate-200">
                Showing preview of first 2 rows and 17 columns (out of 144 Total Fields). Export to Excel to view all fields.
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Content: Pay Register */}
        <TabsContent value="pay_register" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="bg-slate-50 border-b border-slate-200 flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-lg font-bold text-slate-800">Pay Summary for the Month of February – 2026</CardTitle>
                <div className="flex gap-6 mt-2 text-sm text-slate-600 font-medium">
                  <span className="flex items-center gap-2"><Building className="w-4 h-4 text-indigo-500" /> Company: Synture Solution</span>
                  <span className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-emerald-500" /> Number of Employees: 426</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Earnings Section */}
                <div className="space-y-4">
                  <h3 className="text-md font-bold text-slate-800 flex items-center gap-2 border-b border-slate-200 pb-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Earnings Section
                  </h3>
                  <div className="space-y-2">
                    {[
                      { name: 'Basic', val: '4,500,000.00' },
                      { name: 'HRA', val: '2,250,000.00' },
                      { name: 'Education Allowance', val: '120,000.00' },
                      { name: 'Personal Allowance', val: '800,000.00' },
                      { name: 'Stipend', val: '150,000.00' },
                      { name: 'Fuel', val: '300,000.00' },
                      { name: 'Driver', val: '200,000.00' },
                      { name: 'LTA', val: '400,000.00' },
                      { name: 'Bonus', val: '500,000.00' },
                      { name: 'Leave Encashment', val: '150,000.00' },
                      { name: 'Misc Earnings', val: '50,000.00' },
                      { name: 'Notice Pay Reimbursement', val: '0.00' },
                    ].map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm py-1 border-b border-slate-100 last:border-0">
                        <span className="text-slate-600">{item.name}</span>
                        <span className="font-medium text-slate-800">{item.val}</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm py-3 font-bold bg-emerald-50 px-3 rounded-lg text-emerald-800 border border-emerald-100 mt-4">
                      <span>Gross Earnings</span>
                      <span>9,420,000.00</span>
                    </div>
                  </div>
                </div>

                {/* Deductions Section */}
                <div className="space-y-4">
                  <h3 className="text-md font-bold text-slate-800 flex items-center gap-2 border-b border-slate-200 pb-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span> Deductions Section
                  </h3>
                  <div className="space-y-2">
                    {[
                      { name: 'PF', val: '540,000.00' },
                      { name: 'PT', val: '85,200.00' },
                      { name: 'Income Tax', val: '1,200,500.00' },
                      { name: 'ESI', val: '45,600.00' },
                      { name: 'LWF', val: '8,520.00' },
                      { name: 'Canteen', val: '25,000.00' },
                      { name: 'Salary Advance', val: '150,000.00' },
                      { name: 'Transport Deduction', val: '120,000.00' },
                      { name: 'Other Deduction', val: '0.00' },
                    ].map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm py-1 border-b border-slate-100 last:border-0">
                        <span className="text-slate-600">{item.name}</span>
                        <span className="font-medium text-slate-800">{item.val}</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm py-3 font-bold bg-rose-50 px-3 rounded-lg text-rose-800 border border-rose-100 mt-4">
                      <span>Gross Deductions</span>
                      <span>2,174,820.00</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 border-t border-slate-200 pt-6">
                <div className="bg-slate-900 rounded-xl p-6 text-white flex flex-col md:flex-row justify-between items-center gap-4 shadow-xl shadow-slate-200">
                  <div className="text-center md:text-left">
                    <p className="text-slate-400 text-sm font-medium mb-1">Calculation Logic applied</p>
                    <p className="text-lg font-semibold">Gross Earnings (9,420,000) - Gross Deductions (2,174,820)</p>
                  </div>
                  <div className="text-center md:text-right border-t md:border-t-0 md:border-l border-slate-700 pt-4 md:pt-0 md:pl-6">
                    <p className="text-slate-400 text-sm font-medium mb-1">Net Salary Payable</p>
                    <p className="text-3xl font-bold text-emerald-400">₹ 7,245,180.00</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Content: Salary JVs */}
        <TabsContent value="salary_jv" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 gap-6">
            <JVTable 
              title="SALARY JV" 
              columns={[
                { key: 'account', header: 'Account (GL)' },
                { key: 'date', header: 'Posting Date' },
                { key: 'cc', header: 'Cost Center' },
                { key: 'amount', header: 'Amount' },
                { key: 'text', header: 'Line Text' },
                { key: 'location', header: 'Location' },
              ]}
              data={mockSalaryJV}
            />
            <JVTable 
              title="Net Payable Salary JV" 
              columns={[
                { key: 'account', header: 'Account (GL)' },
                { key: 'date', header: 'Posting Date' },
                { key: 'bank', header: 'Bank Account' },
                { key: 'amount', header: 'Amount' },
                { key: 'text', header: 'Line Text' },
                { key: 'location', header: 'Location' },
              ]}
              data={mockNetPayableJV}
            />
          </div>
        </TabsContent>

        {/* Tab Content: Statutory JVs */}
        <TabsContent value="statutory_jv" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <JVTable 
              title="Gratuity JV" 
              columns={[
                { key: 'cc', header: 'Cost Center' },
                { key: 'amount', header: 'Gratuity Amount' },
                { key: 'gl1', header: 'Expense GL' },
                { key: 'gl2', header: 'Provision GL' },
                { key: 'text', header: 'Line Text' },
                { key: 'location', header: 'Location' },
              ]}
              data={mockGratuityJV}
            />
            <JVTable 
              title="Leave Salary JV" 
              columns={[
                { key: 'cc', header: 'Cost Center' },
                { key: 'amount', header: 'Leave Amount' },
                { key: 'gl1', header: 'Expense GL' },
                { key: 'gl2', header: 'Provision GL' },
                { key: 'text', header: 'Line Text' },
                { key: 'location', header: 'Location' },
              ]}
              data={mockLeaveSalaryJV}
            />
            <JVTable 
              title="PF JV" 
              columns={[
                { key: 'account', header: 'Account' },
                { key: 'date', header: 'Posting Date' },
                { key: 'cc', header: 'Cost Center' },
                { key: 'empPf', header: 'Employee PF' },
                { key: 'employerPf', header: 'Employer PF' },
                { key: 'total', header: 'Total PF' },
              ]}
              data={mockPfJV}
            />
            <JVTable 
              title="ESIC JV" 
              columns={[
                { key: 'account', header: 'Account' },
                { key: 'cc', header: 'Cost Center' },
                { key: 'empEsic', header: 'Employee ESIC' },
                { key: 'employerEsic', header: 'Employer ESIC' },
                { key: 'total', header: 'Total ESIC' },
                { key: 'location', header: 'Location' },
              ]}
              data={mockEsicJV}
            />
            <JVTable 
              title="MLWF JV" 
              columns={[
                { key: 'account', header: 'Account' },
                { key: 'date', header: 'Posting Date' },
                { key: 'cc', header: 'Cost Center' },
                { key: 'empMlwf', header: 'Emp MLWF' },
                { key: 'employerMlwf', header: 'Employer MLWF' },
                { key: 'total', header: 'Total MLWF' },
              ]}
              data={mockMlwfJV}
            />
            <JVTable 
              title="Income Tax JV" 
              columns={[
                { key: 'account', header: 'Account (GL)' },
                { key: 'date', header: 'Posting Date' },
                { key: 'empId', header: 'Employee Code' },
                { key: 'empName', header: 'Employee Name' },
                { key: 'amount', header: 'Amount' },
                { key: 'text', header: 'Line Text' },
              ]}
              data={mockIncomeTaxJV}
            />
          </div>
          <JVTable 
            title="Bonus JV (Once in a year)" 
            columns={[
              { key: 'account', header: 'Account (GL)' },
              { key: 'date', header: 'Posting Date' },
              { key: 'cc', header: 'Cost Center' },
              { key: 'amount', header: 'Amount' },
              { key: 'text', header: 'Line Text' },
              { key: 'location', header: 'Location' },
            ]}
            data={mockBonusJV}
          />
        </TabsContent>

        {/* Tab Content: Other JVs */}
        <TabsContent value="other_jv" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <JVTable 
              title="Expenses Reimbursement JV" 
              columns={[
                { key: 'account', header: 'Account (GL)' },
                { key: 'date', header: 'Posting Date' },
                { key: 'empId', header: 'Employee Code' },
                { key: 'amount', header: 'Amount' },
                { key: 'text', header: 'Line Text' },
                { key: 'location', header: 'Location' },
              ]}
              data={mockReimbursementJV}
            />
            <JVTable 
              title="Full and Final Settlement JV" 
              columns={[
                { key: 'account', header: 'Account (GL)' },
                { key: 'date', header: 'Posting Date' },
                { key: 'empId', header: 'Employee Code' },
                { key: 'amount', header: 'Settlement Amount' },
                { key: 'text', header: 'Line Text' },
                { key: 'location', header: 'Location' },
              ]}
              data={mockFnfJV}
            />
            <JVTable 
              title="Overtime JV" 
              columns={[
                { key: 'account', header: 'Account (GL)' },
                { key: 'date', header: 'Posting Date' },
                { key: 'cc', header: 'Cost Center' },
                { key: 'amount', header: 'Amount' },
                { key: 'text', header: 'Line Text' },
                { key: 'location', header: 'Location' },
              ]}
              data={mockOvertimeJV}
            />
            <JVTable 
              title="Contractor Payroll JV" 
              columns={[
                { key: 'account', header: 'Account (GL)' },
                { key: 'date', header: 'Posting Date' },
                { key: 'vendor', header: 'Vendor Code' },
                { key: 'amount', header: 'Amount' },
                { key: 'text', header: 'Line Text' },
                { key: 'location', header: 'Location' },
              ]}
              data={mockContractorJV}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
