import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// Helper to convert number to words (Indian numbering system)
function amountToWords(num) {
    if (!num || num === 0) return "Zero Rupees Only";
    const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    
    if ((num = num.toString()).length > 9) return 'overflow';
    const n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return "";
    let str = '';
    str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
    str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
    return str.trim() + " Rupees Only";
}

export const generatePayslipPDF = (payslip, employee) => {
    // Constants
    const PRIMARY = [79, 70, 229]; // Indigo-600
    const BORDER = [226, 232, 240];
    const LIGHT_BG = [248, 250, 252];
    const TEXT = [30, 41, 59];
    const TEXT_FONT = "helvetica";
    const NUMBER_FONT = "courier";

    // Helpers
    const fmtMoney = (v = 0) => Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const fmtHours = (v = 0) => Number(v || 0).toFixed(1);
    const fmtInt = (v = 0) => Number(v || 0).toFixed(0);

    const pursueString = (str) => (str ? String(str) : "N/A");
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        const d = new Date(dateString);
        return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    };

    const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
    });

    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();

    const fullName = `${employee?.personalDetails?.firstName || ''} ${employee?.personalDetails?.lastName || ''}`.trim() || 'Employee Name';
    const job = employee?.jobDetails || {};
    const bank = employee?.salaryDetails?.bankAccount || {};

    const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const monthName = payslip?.month ? MONTHS[payslip.month - 1] : "N/A";

    // ================= HEADER =================
    // Company Name
    doc.setFont(TEXT_FONT, "bold");
    doc.setFontSize(18);
    doc.setTextColor(...PRIMARY);
    doc.text(pursueString(payslip.organizationName || "Organization Name"), 14, 20);

    // Payslip Title
    doc.setFontSize(14);
    doc.setTextColor(100);
    doc.text("PAYSLIP", W - 14, 20, { align: "right" });

    doc.setFont(TEXT_FONT, "normal");
    doc.setFontSize(10);
    doc.text(`${monthName} ${payslip.year}`, W - 14, 26, { align: "right" });

    doc.setDrawColor(...BORDER);
    doc.line(14, 32, W - 14, 32);

    // ================= INFO GRID =================
    const startY = 40;
    doc.setFontSize(9);
    doc.setTextColor(100);

    // Label Column 1
    doc.text("Employee Name", 14, startY);
    doc.text("Employee ID", 14, startY + 6);
    doc.text("Designation", 14, startY + 12);
    doc.text("Department", 14, startY + 18);

    // Value Column 1
    doc.setFont(TEXT_FONT, "bold");
    doc.setTextColor(...TEXT);
    doc.text(pursueString(fullName), 50, startY);
    doc.text(pursueString(employee?.employeeId), 50, startY + 6);
    doc.text(pursueString(job.designation), 50, startY + 12);
    doc.text(pursueString(job.department), 50, startY + 18);

    // Label Column 2
    doc.setFont(TEXT_FONT, "normal");
    doc.setTextColor(100);
    doc.text("Payslip ID", 110, startY);
    doc.text("Payment Date", 110, startY + 6);
    doc.text("Bank Name", 110, startY + 12);
    doc.text("Account No", 110, startY + 18);

    // Value Column 2
    doc.setFont(TEXT_FONT, "bold");
    doc.setTextColor(...TEXT);
    doc.text(pursueString(payslip.payslipId), 145, startY);
    doc.text(payslip.paymentDate ? formatDate(payslip.paymentDate) : "N/A", 145, startY + 6);
    doc.text(pursueString(bank.bankName), 145, startY + 12);
    doc.text(bank.accountNumber ? `••••${bank.accountNumber.slice(-4)}` : "N/A", 145, startY + 18);

    // ================= ATTENDANCE SUMMARY =================
    const attY = startY + 30;
    doc.setFillColor(...LIGHT_BG);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(14, attY, W - 28, 18, 2, 2, "FD");

    doc.setFont(TEXT_FONT, "normal");
    doc.setFontSize(8);
    doc.setTextColor(100);

    const stats = [
        { label: "Working Days", val: fmtInt(payslip.workingDays) },
        { label: "Present Days", val: fmtInt(payslip.presentDays) },
        { label: "Leave Days", val: fmtInt(payslip.leaveDays) },
        { label: "Overtime (Hrs)", val: fmtHours(payslip.overtimeHours) },
    ];

    let xPos = 24;
    const gap = (W - 48) / 4;
    stats.forEach((stat) => {
        doc.text(stat.label, xPos, attY + 6);
        doc.setFont(TEXT_FONT, "bold");
        doc.setFontSize(10);
        doc.setTextColor(...TEXT);
        doc.text(stat.val, xPos, attY + 13);

        doc.setFont(TEXT_FONT, "normal");
        doc.setFontSize(8);
        doc.setTextColor(100);
        xPos += gap;
    });

    // ================= SALARY TABLE (EARNINGS vs DEDUCTIONS) =================
    const earningsList = [];
    const deductionsList = [];

    // Add Basic / Daily Rate
    if (payslip.salaryType === "perday") {
        earningsList.push({ name: "Daily Rate", amount: payslip.basicSalary });
        earningsList.push({ name: `Working Pay (${payslip.presentDays} days)`, amount: (payslip.basicSalary || 0) * (payslip.presentDays || 0) });
    } else {
        earningsList.push({ name: "Basic Salary", amount: payslip.basicSalary });
    }

    // Add other earnings
    (payslip.earnings || []).forEach(e => {
        earningsList.push({ name: e.type || e.name || "Allowance", amount: e.amount });
    });
    // Add Overtime
    if (payslip.overtimeAmount > 0) {
        earningsList.push({ name: `Overtime (${fmtHours(payslip.overtimeHours)} hrs)`, amount: payslip.overtimeAmount });
    }

    // Add Deductions
    (payslip.deductions || []).forEach(d => {
        deductionsList.push({ name: d.type || d.name || "Deduction", amount: d.amount });
    });

    // Normalize lengths
    const maxRows = Math.max(earningsList.length, deductionsList.length);
    const tableRows = [];

    for (let i = 0; i < maxRows; i++) {
        const earn = earningsList[i] || {};
        const ded = deductionsList[i] || {};
        tableRows.push([
            earn.name || "",
            earn.amount !== undefined ? fmtMoney(earn.amount) : "",
            ded.name || "",
            ded.amount !== undefined ? fmtMoney(ded.amount) : "",
        ]);
    }

    // Calculate accurate Total Earnings for PDF
    const pdfTotalEarnings = payslip.grossSalary || (payslip.salaryType === "perday"
        ? ((payslip.basicSalary || 0) * (payslip.presentDays || 0)) + (payslip.overtimeAmount || 0)
        : (payslip.basicSalary || 0) + (payslip.earnings || []).reduce((sum, e) => sum + (e.amount || 0), 0) + (payslip.overtimeAmount || 0));

    // Calculate accurate Total Deductions for PDF
    const pdfTotalDeductions = payslip.totalDeductions || (payslip.deductions || []).reduce((sum, d) => sum + (d.amount || 0), 0);

    // Add Total Row
    tableRows.push([
        "Total Earnings",
        fmtMoney(pdfTotalEarnings),
        "Total Deductions",
        fmtMoney(pdfTotalDeductions),
    ]);

    autoTable(doc, {
        startY: attY + 25,
        head: [["EARNINGS", "AMOUNT (INR)", "DEDUCTIONS", "AMOUNT (INR)"]],
        body: tableRows,
        theme: "grid",
        styles: {
            font: TEXT_FONT,
            fontSize: 9,
            cellPadding: 5,
            lineColor: BORDER,
            lineWidth: 0.1,
        },
        headStyles: {
            fillColor: PRIMARY,
            textColor: 255,
            fontStyle: "bold",
            halign: "left", // Default alignment
        },
        columnStyles: {
            0: { halign: "left", cellWidth: "auto" },
            1: { halign: "right", font: NUMBER_FONT, cellWidth: 35 },
            2: { halign: "left", cellWidth: "auto" },
            3: { halign: "right", font: NUMBER_FONT, cellWidth: 35 },
        },
        didParseCell: (data) => {
            // Bold the Total Row (last row)
            if (data.row.index === tableRows.length - 1) {
                data.cell.styles.fontStyle = "bold";
                data.cell.styles.fillColor = [240, 240, 240];
            }
        }
    });

    // ================= NET PAY SECTION =================
    const finalY = doc.lastAutoTable.finalY + 10;

    // Box for Net Pay
    doc.setDrawColor(...PRIMARY);
    doc.setLineWidth(0.5);
    doc.rect(14, finalY, W - 28, 20);

    doc.setFont(TEXT_FONT, "bold");
    doc.setFontSize(11);
    doc.setTextColor(...PRIMARY);
    doc.text("NET SALARY PAYABLE", 20, finalY + 8);

    doc.setFontSize(14);
    doc.setTextColor(...TEXT);
    doc.text(`INR ${fmtMoney(payslip.netSalary)}`, W - 20, finalY + 8, { align: "right" });

    // Amount in words
    doc.setFont(TEXT_FONT, "italic");
    doc.setFontSize(9);
    doc.setTextColor(80);
    const amountWords = amountToWords(payslip.netSalary);
    doc.text(`( ${amountWords} )`, 20, finalY + 16);

    // ================= SIGNATURES =================
    const sigY = finalY + 45;

    doc.setFont(TEXT_FONT, "normal");
    doc.setFontSize(9);
    doc.setTextColor(...TEXT);

    // Right Sig
    doc.text("Authorized Signatory", W - 60, sigY + 5);
    doc.text("HR Department", W - 60, sigY + 10);
    doc.line(W - 60, sigY, W - 14, sigY);

    // ================= FOOTER =================
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text("This is a computer-generated document and does not require a physical signature.", W / 2, H - 10, { align: "center" });

    // Save
    doc.save(`Payslip_${fullName.replace(/\s+/g, "_")}_${monthName}_${payslip.year}.pdf`);
};
