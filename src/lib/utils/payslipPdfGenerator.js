import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const generatePayslipPDF = (payslip, employee) => {
    // A4 dimensions are roughly 210 x 297 mm
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    
    // Config
    const margin = 10;
    const pageWidth = doc.internal.pageSize.width;
    const contentWidth = pageWidth - (margin * 2);
    let yPos = margin;

    // --- Header ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    const orgName = employee?.jobDetails?.organizationId?.name || employee?.organization?.name || "Synture Solutions";
    doc.setTextColor(0, 0, 150); // Dark Blue/Indigo for highlighting
    doc.text(orgName, margin, yPos + 6);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text("Synture Solutions", margin, yPos + 10);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(0, 0, 0);
    const address = "First Floor, North East Block, Display Building, NAC Campus, Cyberabad, Kondapur, Hyderabad-T , 500084, India";
    doc.text(address, pageWidth / 2, yPos + 6, { align: "center" });

    yPos += 18;

    // --- Title ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(`Payslip for the month of - ${payslip.month} ${payslip.year}`, pageWidth / 2, yPos, { align: "center" });
    yPos += 5;

    // --- Employee Details Table ---
    autoTable(doc, {
        startY: yPos,
        theme: 'plain',
        styles: { fontSize: 9, cellPadding: 1, textColor: [0, 0, 0] },
        columnStyles: {
            0: { cellWidth: 30, fontStyle: 'normal' },
            1: { cellWidth: 60, fontStyle: 'normal' },
            2: { cellWidth: 35, fontStyle: 'normal' },
            3: { cellWidth: 'auto', fontStyle: 'normal' }
        },
        body: [
            ['Name:', employee?.personalDetails?.firstName + " " + employee?.personalDetails?.lastName, 'Employee No:', employee?.employeeId || ''],
            ['Joining Date:', employee?.jobDetails?.joiningDate ? new Date(employee.jobDetails.joiningDate).toLocaleDateString() : '', 'Bank Name:', employee?.bankDetails?.bankName || ''],
            ['Designation:', employee?.jobDetails?.designation || '', 'Bank Account No:', employee?.bankDetails?.accountNumber || ''],
            ['Department:', employee?.jobDetails?.department || '', 'PAN Number:', employee?.bankDetails?.panNumber || ''],
            ['Location:', employee?.jobDetails?.location || '', 'PF No:', employee?.bankDetails?.pfNumber || ''],
            ['Effective Work Days:', (payslip.totalDays || 30).toString(), 'PF UAN:', employee?.bankDetails?.uanNumber || ''],
            ['LOP:', (payslip.lopDays || 0).toString(), 'ESI Number:', employee?.bankDetails?.esiNumber || '']
        ],
        didDrawPage: (data) => { yPos = data.cursor.y + 5; }
    });

    // Draw borders manually for Employee Table to match PDF
    doc.setDrawColor(0);
    doc.setLineWidth(0.3);
    doc.rect(margin, yPos - 35, contentWidth, 34);

    // --- Earnings & Deductions Table ---
    const earningsBody = [];
    let totalEarnings = 0;
    
    // Standardize Earnings
    const basic = payslip.basicSalary || payslip.components?.basic || 0;
    const hra = payslip.components?.hra || 0;
    const conveyance = payslip.components?.conveyance || 0;
    const medical = payslip.components?.medical || 0;
    const special = payslip.components?.special || 0;
    
    if (basic > 0) { earningsBody.push(['BASIC', '0000.00', basic.toFixed(2)]); totalEarnings += basic; }
    if (hra > 0) { earningsBody.push(['HRA', '0000.00', hra.toFixed(2)]); totalEarnings += hra; }
    if (conveyance > 0) { earningsBody.push(['CONVEYANCE', '0000.00', conveyance.toFixed(2)]); totalEarnings += conveyance; }
    if (medical > 0) { earningsBody.push(['MEDICAL ALLOWANCE', '0000.00', medical.toFixed(2)]); totalEarnings += medical; }
    if (special > 0) { earningsBody.push(['OTHER ALLOWANCE', '0000.00', special.toFixed(2)]); totalEarnings += special; }

    const deductionsBody = [];
    let totalDeductions = 0;

    const pf = payslip.deductions?.pf || 0;
    const pt = payslip.deductions?.pt || 0;
    const tds = payslip.deductions?.tds || 0;
    const lop = payslip.deductions?.lopAmount || 0;

    if (pf > 0) { deductionsBody.push(['PF', pf.toFixed(2)]); totalDeductions += pf; }
    if (pt > 0) { deductionsBody.push(['PROF TAX', pt.toFixed(2)]); totalDeductions += pt; }
    if (tds > 0) { deductionsBody.push(['INCOME TAX', tds.toFixed(2)]); totalDeductions += tds; }
    if (lop > 0) { deductionsBody.push(['LOP', lop.toFixed(2)]); totalDeductions += lop; }

    // Pad arrays to equal length
    const maxRows = Math.max(earningsBody.length, deductionsBody.length, 5); // Ensure at least 5 rows
    const tableBody = [];
    for (let i = 0; i < maxRows; i++) {
        const eRow = earningsBody[i] || ['', '', ''];
        const dRow = deductionsBody[i] || ['', ''];
        tableBody.push([...eRow, dRow[0], dRow[1]]);
    }
    
    // Add Total Row
    tableBody.push([
        { content: 'Total Earnings', styles: { fontStyle: 'bold' } },
        { content: totalEarnings.toFixed(2), styles: { fontStyle: 'bold', halign: 'right' } },
        { content: totalEarnings.toFixed(2), styles: { fontStyle: 'bold', halign: 'right' } },
        { content: 'Total Deduction', styles: { fontStyle: 'bold' } },
        { content: totalDeductions.toFixed(2), styles: { fontStyle: 'bold', halign: 'right' } }
    ]);

    autoTable(doc, {
        startY: yPos,
        theme: 'grid',
        styles: { fontSize: 9, cellPadding: 1, textColor: [0, 0, 0], lineColor: [0, 0, 0], lineWidth: 0.3 },
        headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold' },
        head: [['Earnings', 'Master', 'Amount', 'Deductions', 'Amount']],
        body: tableBody,
        columnStyles: {
            0: { cellWidth: 50 },
            1: { cellWidth: 25, halign: 'right' },
            2: { cellWidth: 25, halign: 'right' },
            3: { cellWidth: 60 },
            4: { cellWidth: 'auto', halign: 'right' }
        },
        didDrawPage: (data) => { yPos = data.cursor.y; }
    });

    // Net Pay Row
    const netPay = payslip.netSalary || (totalEarnings - totalDeductions);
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
        styles: { fontSize: 9, cellPadding: 1, textColor: [0, 0, 0], lineColor: [0, 0, 0], lineWidth: 0.3 },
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
            // Simulated Data
            ['BASIC', basic.toFixed(2), '', basic.toFixed(2), 'Income after Section 10 Exemption'],
            ['HRA', hra.toFixed(2), '0.00', hra.toFixed(2), 'Profession Tax'],
            ['CONVEYANCE', conveyance.toFixed(2), '0.00', conveyance.toFixed(2), 'Standard Deduction'],
            ['MEDICAL ALLOWANCE', medical.toFixed(2), '0.00', medical.toFixed(2), 'Total VI A Deduction'],
            [{ content: 'Grand Total', styles: { fontStyle: 'bold' } }, totalEarnings.toFixed(2), '0.00', totalEarnings.toFixed(2), 'Total Tax']
        ],
        didDrawPage: (data) => { yPos = data.cursor.y; }
    });
    yPos += 15;

    // --- Footer Remarks ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Remarks:", margin, yPos);
    
    doc.setDrawColor(0);
    doc.line(margin, yPos + 2, margin + contentWidth, yPos + 2);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("This is a computer generated payslip and does not require a signature", pageWidth / 2, yPos + 6, { align: "center" });

    // Print Date
    const printDate = new Date().toLocaleString('en-US', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
    doc.setTextColor(0, 0, 0);
    doc.text(`Print Date:${printDate}`, margin, yPos + 20);

    doc.save(`Payslip_${employee?.personalDetails?.firstName || 'Emp'}_${payslip.month}_${payslip.year}.pdf`);
};
