import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const generatePayslipPDF = (payslip, employeeArg) => {
    if (!payslip) {
        console.error("Missing payslip data for PDF generation");
        return;
    }

    // Robust employee resolution: accept passed arg, or fall back to payslip.employee if it's a populated object
    const emp = (employeeArg && typeof employeeArg === 'object' && employeeArg !== null)
        ? employeeArg
        : (payslip.employee && typeof payslip.employee === 'object' && payslip.employee !== null)
            ? payslip.employee
            : {};

    // Multi-layer field fallbacks so any payslip will always print correctly
    const fullName = (`${emp?.personalDetails?.firstName || ''} ${emp?.personalDetails?.lastName || ''}`.trim())
        || payslip.employeeName
        || emp?.name
        || 'N/A';

    const employeeNo = emp?.employeeId || payslip.employeeId || 'N/A';
    const designation = emp?.jobDetails?.designation || payslip.designation || 'N/A';
    const department = emp?.jobDetails?.department || payslip.department || 'N/A';
    const location = emp?.jobDetails?.location || payslip.location || 'N/A';
    const bankName = emp?.salaryDetails?.bankAccount?.bankName || payslip.bankName || 'N/A';
    const accountNo = emp?.salaryDetails?.bankAccount?.accountNumber || payslip.accountNumber || 'N/A';
    const panNumber = emp?.salaryDetails?.panNumber || payslip.panNumber || 'N/A';
    const pfNumber = emp?.salaryDetails?.pfNumber || payslip.pfNumber || 'N/A';
    const uanNumber = emp?.salaryDetails?.uanNumber || payslip.uanNumber || 'N/A';
    const esiNumber = emp?.salaryDetails?.esiNumber || payslip.esiNumber || 'N/A';

    const joiningRaw = emp?.personalDetails?.dateOfJoining
        || emp?.jobDetails?.joiningDate
        || payslip.joiningDate;
    const joiningDate = joiningRaw ? new Date(joiningRaw).toLocaleDateString('en-IN') : 'N/A';

    const doc = new jsPDF();
    const margin = 14;
    const pageWidth = doc.internal.pageSize.width;
    const contentWidth = pageWidth - (margin * 2);
    let yPos = margin;

    // --- Header ---
    const orgName = emp?.jobDetails?.organizationId?.name
        || emp?.organization?.name
        || payslip.organizationName
        || "Synture Solutions";

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 150);
    doc.text(orgName, pageWidth / 2, yPos + 6, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text("Synture Solutions", pageWidth / 2, yPos + 12, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(0, 0, 0);
    const address = "First Floor, North East Block, Display Building, NAC Campus, Cyberabad, Kondapur, Hyderabad-T , 500084, India";
    doc.text(address, pageWidth / 2, yPos + 17, { align: "center" });

    yPos += 25;

    // --- Title ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);

    const monthNames = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    let displayMonth = payslip.month;
    if (!isNaN(payslip.month) && payslip.month >= 1 && payslip.month <= 12) {
        displayMonth = monthNames[parseInt(payslip.month)];
    }

    doc.text(`Payslip for the month of - ${displayMonth} ${payslip.year}`, pageWidth / 2, yPos, { align: "center" });
    yPos += 8;

    // --- Employee Details Table ---
    const empTableStartY = yPos;

    autoTable(doc, {
        startY: empTableStartY,
        theme: 'plain',
        styles: { fontSize: 9, cellPadding: 2, textColor: [0, 0, 0] },
        columnStyles: {
            0: { cellWidth: 35, fontStyle: 'normal' },
            1: { cellWidth: 55, fontStyle: 'normal' },
            2: { cellWidth: 35, fontStyle: 'normal' },
            3: { cellWidth: 'auto', fontStyle: 'normal' }
        },
        body: [
            ['Name:', fullName, 'Employee No:', employeeNo],
            ['Joining Date:', joiningDate, 'Bank Name:', bankName],
            ['Designation:', designation, 'Bank Account No:', accountNo],
            ['Department:', department, 'PAN Number:', panNumber],
            ['Location:', location, 'PF No:', pfNumber],
            ['Effective Work Days:', (payslip.workingDays || payslip.totalDays || 30).toString(), 'PF UAN:', uanNumber],
            ['LOP:', (payslip.lopDays || 0).toString(), 'ESI Number:', esiNumber]
        ],
        didDrawPage: (data) => {
            yPos = data.cursor.y + 5;
        }
    });

    // Draw borders manually for Employee Table to match PDF
    doc.setDrawColor(0);
    doc.setLineWidth(0.3);
    const empTableHeight = yPos - empTableStartY - 5;
    doc.rect(margin, empTableStartY, contentWidth, empTableHeight);

    // --- Earnings & Deductions Table ---
    const earningsBody = [];
    let totalEarnings = 0;

    // Explicitly add Basic Salary
    if (payslip.basicSalary) {
        earningsBody.push(['Basic Salary', '', payslip.basicSalary.toFixed(2)]);
        totalEarnings += Number(payslip.basicSalary);
    }

    if (payslip.earnings && Array.isArray(payslip.earnings)) {
        payslip.earnings.forEach(e => {
            const amount = Number(e.amount || e.value) || 0;
            if (amount > 0) {
                earningsBody.push([e.type || e.name || 'Allowance', '', amount.toFixed(2)]);
                totalEarnings += amount;
            }
        });
    }

    // Fallback if UI calculated a different gross salary
    if (payslip.grossSalary && totalEarnings === 0) {
        earningsBody.push(['Consolidated Earnings', '', payslip.grossSalary.toFixed(2)]);
        totalEarnings = payslip.grossSalary;
    }

    const deductionsBody = [];
    let totalDeductions = 0;

    if (payslip.deductions && Array.isArray(payslip.deductions)) {
        payslip.deductions.forEach(d => {
            const amount = Number(d.amount || d.value) || 0;
            if (amount > 0) {
                deductionsBody.push([d.type || d.name || 'Deduction', amount.toFixed(2)]);
                totalDeductions += amount;
            }
        });
    }

    // Pad arrays to equal length
    const maxRows = Math.max(earningsBody.length, deductionsBody.length, 5);
    const tableBody = [];
    for (let i = 0; i < maxRows; i++) {
        const eRow = earningsBody[i] || ['', '', ''];
        const dRow = deductionsBody[i] || ['', ''];
        tableBody.push([...eRow, dRow[0], dRow[1]]);
    }

    // Add Total Row
    const finalGross = payslip.grossSalary || totalEarnings;
    const finalDeductions = payslip.totalDeductions || totalDeductions;

    tableBody.push([
        { content: 'Total Earnings', styles: { fontStyle: 'bold' } },
        { content: '', styles: { fontStyle: 'bold' } },
        { content: finalGross.toFixed(2), styles: { fontStyle: 'bold', halign: 'right' } },
        { content: 'Total Deduction', styles: { fontStyle: 'bold' } },
        { content: finalDeductions.toFixed(2), styles: { fontStyle: 'bold', halign: 'right' } }
    ]);

    autoTable(doc, {
        startY: yPos,
        theme: 'grid',
        styles: { fontSize: 9, cellPadding: 2, textColor: [0, 0, 0], lineColor: [0, 0, 0], lineWidth: 0.3 },
        headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold' },
        head: [['Earnings', 'Master', 'Amount', 'Deductions', 'Amount']],
        body: tableBody,
        columnStyles: {
            0: { cellWidth: 50 },
            1: { cellWidth: 25, halign: 'center' },
            2: { cellWidth: 25, halign: 'right' },
            3: { cellWidth: 60 },
            4: { cellWidth: 'auto', halign: 'right' }
        },
        didDrawPage: (data) => { yPos = data.cursor.y; }
    });

    // Net Pay Row
    const netPay = payslip.netSalary || (finalGross - finalDeductions);
    doc.setDrawColor(0);
    doc.setLineWidth(0.3);
    doc.rect(margin, yPos, contentWidth, 12);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Net Pay for the month :   ${netPay.toFixed(2)}`, margin + 2, yPos + 5);
    doc.text("(Rupees Only)", margin + 2, yPos + 10);
    yPos += 15;

    // --- TDS Details Table ---
    autoTable(doc, {
        startY: yPos,
        theme: 'grid',
        styles: { fontSize: 9, cellPadding: 2, textColor: [0, 0, 0], lineColor: [0, 0, 0], lineWidth: 0.3 },
        headStyles: { fillColor: [200, 200, 200], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' },
        head: [[{ content: 'TDS Details', colSpan: 5 }]],
        body: [
            [
                { content: 'Description', styles: { fontStyle: 'bold', fillColor: [255, 255, 255] } },
                { content: 'Gross', styles: { fontStyle: 'bold', fillColor: [255, 255, 255], halign: 'center' } },
                { content: 'Exempt', styles: { fontStyle: 'bold', fillColor: [255, 255, 255], halign: 'center' } },
                { content: 'Taxable', styles: { fontStyle: 'bold', fillColor: [255, 255, 255], halign: 'center' } },
                { content: 'Income Tax Deduction', styles: { fontStyle: 'bold', fillColor: [255, 255, 255], halign: 'center' } }
            ],
            ['BASIC', (payslip.basicSalary || 0).toFixed(2), '', (payslip.basicSalary || 0).toFixed(2), 'Income after Section 10 Exemption'],
            ['Total Allowances', (finalGross - (payslip.basicSalary || 0)).toFixed(2), '0.00', (finalGross - (payslip.basicSalary || 0)).toFixed(2), 'Profession Tax'],
            [{ content: 'Grand Total', styles: { fontStyle: 'bold' } }, finalGross.toFixed(2), '0.00', finalGross.toFixed(2), 'Total Tax']
        ],
        didDrawPage: (data) => { yPos = data.cursor.y; }
    });
    yPos += 10;

    // --- Footer Remarks ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Remarks:", margin, yPos);

    doc.setDrawColor(0);
    doc.line(margin, yPos + 2, margin + contentWidth, yPos + 2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("This is a computer generated payslip and does not require a signature", pageWidth / 2, yPos + 8, { align: "center" });

    // Print Date
    const printDate = new Date().toLocaleString('en-US', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
    doc.setTextColor(0, 0, 0);
    doc.text(`Print Date: ${printDate}`, margin, yPos + 20);

    const empName = fullName !== 'N/A' ? fullName.replace(/\s+/g, '_') : 'Employee';
    doc.save(`Payslip_${empName}_${displayMonth}_${payslip.year}.pdf`);
};
