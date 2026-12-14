"use client";

import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const NA = "N/A";
export const inr = (v) => `₹${Math.round(Number(v) || 0).toLocaleString("en-IN")}`;
const num = (v) => Math.round(Number(v) || 0);

/** Download several sheets as one .xlsx: sheets = [{ name, rows: [ {col: value} ] }] */
export function downloadXlsx(fileName, sheets) {
    const wb = XLSX.utils.book_new();
    sheets.forEach(({ name, rows }) => {
        const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Info: "No data" }]);
        XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
    });
    XLSX.writeFile(wb, `${fileName}.xlsx`);
}

export function downloadText(fileName, text) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
}

/** EPFO ECR 2.0 text format: fields separated by #~# */
export function pfEcrText(rows) {
    return rows.map(r => [
        r.uan || "", r.name, num(r.gross), num(r.epfWages), num(r.epsWages), num(r.edliWages),
        num(r.eeShare), num(r.epsShare), num(r.erShare), num(r.ncpDays), 0,
    ].join("#~#")).join("\n");
}

const rs = (v) => `Rs. ${num(v).toLocaleString("en-IN")}`;

function drawPayslip(doc, p, groupName, periodLabel) {
    const c = p.calc || {};
    const e = c.earned || {};
    doc.setFontSize(14);
    doc.setFont(undefined, "bold");
    doc.text(p.entityName || groupName, 105, 16, { align: "center" });
    doc.setFontSize(10);
    doc.setFont(undefined, "normal");
    doc.text(`Payslip for ${periodLabel}`, 105, 23, { align: "center" });

    autoTable(doc, {
        startY: 29,
        theme: "grid",
        styles: { fontSize: 9 },
        body: [
            ["Employee Code", p.empCode, "Employee Name", p.name],
            ["Department", p.department || "-", "Gender", p.gender || "-"],
            ["UAN", p.uan || NA, "ESIC No.", p.esicNumber || NA],
            ["Days in Month", String(c.daysInMonth ?? "-"), "Paid Days", String(c.paidDays ?? "-")],
            ["Unpaid Days", String(c.unpaidDays ?? 0), "PT State", c.ptState || "-"],
        ],
    });

    const earnings = [
        ["Basic", rs(e.basic)], ["PF Salary", rs(e.pfSalary)], ["HRA", rs(e.hra)],
        ["Conveyance Reimb.", rs(e.conveyance)], ["Skill Allowance", rs(e.skill)],
    ];
    if (c.incentive) earnings.push(["Incentive / Arrears", rs(c.incentive)]);
    const deductions = [
        ["Provident Fund", rs(c.pf)], ["ESIC", rs(c.esic)], ["Professional Tax", rs(c.pt)],
        ["TDS", rs(c.tds)], ["Advance / Loan", rs(c.advance)],
    ];
    const rowsCount = Math.max(earnings.length, deductions.length);
    const body = [];
    for (let i = 0; i < rowsCount; i++) {
        body.push([...(earnings[i] || ["", ""]), ...(deductions[i] || ["", ""])]);
    }
    body.push([
        { content: "Gross Earnings", styles: { fontStyle: "bold" } }, { content: rs((c.earnedGross || 0) + (c.incentive || 0)), styles: { fontStyle: "bold" } },
        { content: "Total Deductions", styles: { fontStyle: "bold" } }, { content: rs(c.totalDeductions), styles: { fontStyle: "bold" } },
    ]);

    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 6,
        theme: "grid",
        head: [["Earnings", "Amount", "Deductions", "Amount"]],
        headStyles: { fillColor: [79, 70, 229] },
        styles: { fontSize: 9 },
        body,
    });

    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 4,
        theme: "plain",
        styles: { fontSize: 11, fontStyle: "bold" },
        body: [["Net Pay", rs(c.net)]],
    });

    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 4,
        theme: "grid",
        head: [["Employer Contributions (not deducted)", "Amount"]],
        headStyles: { fillColor: [100, 116, 139] },
        styles: { fontSize: 8 },
        body: [["Employer PF", rs(c.pfEmployer)], ["Employer ESIC", rs(c.esicEmployer)]],
    });

    doc.setFontSize(8);
    doc.setTextColor(120);
    doc.text("This is a system generated payslip.", 105, doc.lastAutoTable.finalY + 10, { align: "center" });
    doc.setTextColor(0);
}

/** One PDF with one page per payslip */
export function downloadPayslipsPdf(payslips, groupName, month, year, fileName) {
    if (!payslips.length) return;
    const doc = new jsPDF();
    const periodLabel = `${MONTHS[month - 1]} ${year}`;
    payslips.forEach((p, i) => {
        if (i > 0) doc.addPage();
        drawPayslip(doc, p, groupName, periodLabel);
    });
    doc.save(`${fileName}.pdf`);
}
