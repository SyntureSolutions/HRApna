import jsPDF from "jspdf";
import "jspdf-autotable";

export const generatePayslipPDF = (payslip, employee) => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const companyName = payslip.organizationName || "MVP Company Ltd";
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const period = `${monthNames[payslip.month - 1]} ${payslip.year}`;
  
  // Colors
  const primaryColor = [30, 64, 175]; // Blue-800
  const secondaryColor = [71, 85, 105]; // Slate-600
  const lightBg = [248, 250, 252]; // Slate-50

  // 1. Header
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 30, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text(companyName, 15, 18);

  doc.setFontSize(22);
  doc.text("PAYSLIP", 195, 18, { align: "right" });

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Salary slip for the month of ${period}`, 195, 24, { align: "right" });

  // 2. Employee Details Section
  let yPos = 40;
  
  doc.setTextColor(...secondaryColor);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("EMPLOYEE SUMMARY", 15, yPos);
  
  yPos += 5;
  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.line(15, yPos, 195, yPos);
  yPos += 5;

  const empName = `${employee?.personalDetails?.firstName || ''} ${employee?.personalDetails?.lastName || ''}`.trim() || 'Employee Name';
  const empId = employee?.employeeId || 'N/A';
  const designation = employee?.jobDetails?.designation || 'N/A';
  const department = employee?.jobDetails?.department || 'N/A';

  doc.setFont("helvetica", "normal");
  
  // Column 1
  doc.text(`Employee Name:`, 15, yPos);
  doc.setFont("helvetica", "bold");
  doc.text(empName, 45, yPos);
  
  doc.setFont("helvetica", "normal");
  doc.text(`Employee ID:`, 15, yPos + 6);
  doc.setFont("helvetica", "bold");
  doc.text(empId, 45, yPos + 6);

  // Column 2
  doc.setFont("helvetica", "normal");
  doc.text(`Designation:`, 110, yPos);
  doc.setFont("helvetica", "bold");
  doc.text(designation, 140, yPos);
  
  doc.setFont("helvetica", "normal");
  doc.text(`Department:`, 110, yPos + 6);
  doc.setFont("helvetica", "bold");
  doc.text(department, 140, yPos + 6);

  yPos += 15;

  // 3. Attendance Summary
  doc.setFillColor(...lightBg);
  doc.rect(15, yPos, 180, 15, "F");
  
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text(`Total Days: ${payslip.workingDays}`, 20, yPos + 9);
  doc.text(`Present: ${payslip.presentDays}`, 70, yPos + 9);
  doc.text(`Leaves: ${payslip.leaveDays}`, 120, yPos + 9);
  doc.setTextColor(220, 38, 38); // Red
  doc.text(`Loss of Pay (LOP): ${payslip.lopDays}`, 160, yPos + 9);
  
  doc.setTextColor(...secondaryColor);
  yPos += 25;

  // 4. Earnings & Deductions Tables
  const earningsData = payslip.earnings.map(e => [e.type, `,1${e.amount.toLocaleString()}`]);
  const deductionsData = payslip.deductions.map(d => [d.type, `,1${d.amount.toLocaleString()}`]);

  // Ensure arrays are equal length for horizontal side-by-side tables
  const rowCount = Math.max(earningsData.length, deductionsData.length);
  for(let i = earningsData.length; i < rowCount; i++) earningsData.push(["", ""]);
  for(let i = deductionsData.length; i < rowCount; i++) deductionsData.push(["", ""]);

  doc.autoTable({
    startY: yPos,
    margin: { left: 15, right: 105 },
    head: [["EARNINGS", "AMOUNT"]],
    body: earningsData,
    theme: "grid",
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: "bold" },
    columnStyles: { 0: { cellWidth: "auto" }, 1: { cellWidth: 30, halign: "right" } },
    styles: { fontSize: 9, cellPadding: 4 },
  });

  const finalEarningsY = doc.lastAutoTable.finalY;

  doc.autoTable({
    startY: yPos,
    margin: { left: 105, right: 15 },
    head: [["DEDUCTIONS", "AMOUNT"]],
    body: deductionsData,
    theme: "grid",
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: "bold" },
    columnStyles: { 0: { cellWidth: "auto" }, 1: { cellWidth: 30, halign: "right" } },
    styles: { fontSize: 9, cellPadding: 4 },
  });

  const finalY = Math.max(finalEarningsY, doc.lastAutoTable.finalY);

  // 5. Totals
  doc.setDrawColor(226, 232, 240);
  
  // Gross Salary
  doc.setFillColor(248, 250, 252);
  doc.rect(15, finalY, 90, 10, "FD");
  doc.setFont("helvetica", "bold");
  doc.text("Gross Earnings:", 20, finalY + 6);
  doc.text(`,1${payslip.grossSalary.toLocaleString()}`, 100, finalY + 6, { align: "right" });

  // Total Deductions
  doc.rect(105, finalY, 90, 10, "FD");
  doc.text("Total Deductions:", 110, finalY + 6);
  doc.text(`,1${payslip.totalDeductions.toLocaleString()}`, 190, finalY + 6, { align: "right" });

  // Net Salary
  doc.setFillColor(241, 245, 249);
  doc.rect(15, finalY + 10, 180, 12, "F");
  
  doc.setFontSize(12);
  doc.setTextColor(...primaryColor);
  doc.text("NET SALARY PAYABLE:", 20, finalY + 18);
  doc.setFontSize(14);
  doc.text(`,1${payslip.netSalary.toLocaleString()}`, 190, finalY + 18, { align: "right" });

  // 6. Footer
  const pageHeight = doc.internal.pageSize.height;
  doc.setTextColor(148, 163, 184); // Slate-400
  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  doc.text("This is a computer-generated payslip and does not require a physical signature.", 105, pageHeight - 15, { align: "center" });

  doc.save(`${payslip.payslipId}.pdf`);
};
