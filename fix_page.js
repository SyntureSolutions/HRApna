const fs = require('fs');

function fix() {
    let lines = fs.readFileSync('src/app/(dashboard)/payroll/taxes/page.jsx', 'utf8').split('\n');

    let drawStart = -1;
    let bulkStart = -1;

    for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes('const drawPartBPdf') && drawStart === -1) {
            drawStart = i - 1; // get the comment too
        }
        if (lines[i].includes('const handleBulkPublish')) {
            bulkStart = i;
            break;
        }
    }

    if (drawStart === -1 || bulkStart === -1) {
        console.error("Could not find boundaries", drawStart, bulkStart);
        return;
    }

    console.log(`Replacing from ${drawStart} to ${bulkStart}`);

    const newCode = `    // Reusable function to draw Part B PDF
    const drawPartBPdf = (data) => {
        const doc = new jsPDF();
        
        // --- HEADER ---
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('FORM NO. 16', 105, 15, null, null, 'center');
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('[See rule 31(1)(a)]', 105, 20, null, null, 'center');
        doc.setFont('helvetica', 'bold');
        doc.text('PART B (Annexure)', 105, 25, null, null, 'center');
        doc.setFont('helvetica', 'normal');
        doc.text('Details of Salary paid and any other income and tax deducted', 105, 30, null, null, 'center');
        doc.line(14, 32, 196, 32);

        // --- EMPLOYER & EMPLOYEE INFO ---
        autoTable(doc, {
            startY: 35,
            theme: 'grid',
            head: [['Name and address of the Employer', 'Name and address of the Employee']],
            body: [
                [
                    \`\${data.employer.name}\\n\${data.employer.address}\\n\\nPAN: \${data.employer.pan}\\nTAN: \${data.employer.tan}\`,
                    \`\${data.employee.name}\\n\${data.employee.address}\\n\\nPAN: \${data.employee.pan}\\nEmp ID: \${data.employee.empId}\`
                ]
            ],
            styles: { fontSize: 9, cellPadding: 3 },
            headStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' },
        });

        // --- FY & AY ---
        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 5,
            theme: 'grid',
            head: [['Financial Year', 'Assessment Year']],
            body: [[data.financialYear, data.assessmentYear]],
            styles: { fontSize: 9, cellPadding: 2, halign: 'center' },
            headStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' },
        });

        // --- SALARY DETAILS (PART B) ---
        const agg = data.aggregates;
        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 5,
            theme: 'grid',
            styles: { fontSize: 8, cellPadding: 2 },
            columnStyles: { 0: { cellWidth: 10 }, 1: { cellWidth: 120 }, 2: { cellWidth: 40, halign: 'right' } },
            body: [
                [{ content: '1.', rowSpan: 4 }, 'Gross Salary', ''],
                ['(a) Salary as per provisions contained in sec. 17(1)', \`Rs. \${agg.totalGrossSalary.toLocaleString()}\`],
                ['(b) Value of perquisites u/s 17(2)', 'Rs. 0'],
                ['(c) Profits in lieu of salary u/s 17(3)', 'Rs. 0'],
                ['2.', 'Less: Allowances to the extent exempt u/s 10 (e.g., HRA)', \`Rs. 0\`],
                ['3.', { content: 'Balance (1 - 2)', styles: { fontStyle: 'bold' } }, { content: \`Rs. \${agg.totalGrossSalary.toLocaleString()}\`, styles: { fontStyle: 'bold' } }],
                [{ content: '4.', rowSpan: 3 }, 'Deductions under section 16', ''],
                ['(a) Standard deduction u/s 16(ia)', \`Rs. \${agg.standardDeduction.toLocaleString()}\`],
                ['(b) Tax on employment u/s 16(iii) (Professional Tax)', \`Rs. \${agg.totalPT.toLocaleString()}\`],
                ['5.', { content: 'Income chargeable under the head "Salaries" (3 - 4)', styles: { fontStyle: 'bold' } }, { content: \`Rs. \${agg.incomeChargeableUnderSalaries.toLocaleString()}\`, styles: { fontStyle: 'bold' } }],
                ['6.', 'Add: Any other income reported by the employee', 'Rs. 0'],
                ['7.', { content: 'Gross Total Income (5 + 6)', styles: { fontStyle: 'bold' } }, { content: \`Rs. \${agg.incomeChargeableUnderSalaries.toLocaleString()}\`, styles: { fontStyle: 'bold' } }],
                [{ content: '8.', rowSpan: 2 }, 'Deductions under Chapter VI-A', ''],
                ['(a) Section 80C (Provident Fund, LIC, etc.)', \`Rs. \${agg.deduction80C.toLocaleString()}\`],
                ['9.', { content: 'Total Chapter VI-A Deductions', styles: { fontStyle: 'bold' } }, { content: \`Rs. \${agg.totalChapterVIA.toLocaleString()}\`, styles: { fontStyle: 'bold' } }],
                ['10.', { content: 'Total Taxable Income (7 - 9)', styles: { fontStyle: 'bold' } }, { content: \`Rs. \${agg.totalTaxableIncome.toLocaleString()}\`, styles: { fontStyle: 'bold' } }],
                ['11.', 'Tax on Total Income', \`Rs. \${agg.taxOnTotalIncome.toLocaleString()}\`],
                ['12.', 'Health and Education Cess @ 4%', \`Rs. \${agg.healthAndEducationCess.toLocaleString()}\`],
                ['13.', { content: 'Tax Payable (11 + 12)', styles: { fontStyle: 'bold' } }, { content: \`Rs. \${agg.finalTaxLiability.toLocaleString()}\`, styles: { fontStyle: 'bold' } }],
                ['14.', 'Less: Relief under section 89', 'Rs. 0'],
                ['15.', { content: 'Net Tax Payable (13 - 14)', styles: { fontStyle: 'bold' } }, { content: \`Rs. \${agg.finalTaxLiability.toLocaleString()}\`, styles: { fontStyle: 'bold' } }],
            ]
        });

        // --- VERIFICATION ---
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('Verification', 14, doc.lastAutoTable.finalY + 10);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const verificationText = \`I, _________________, son/daughter of _________________ working in the capacity of _________________ do hereby certify that the information given above is true, complete and correct and is based on the books of account, documents, TDS statements, and other available records.\`;
        doc.text(verificationText, 14, doc.lastAutoTable.finalY + 16, { maxWidth: 180, lineHeightFactor: 1.5 });

        doc.text(\`Place: _________________\`, 14, doc.lastAutoTable.finalY + 35);
        doc.text(\`Date:  _________________\`, 14, doc.lastAutoTable.finalY + 42);
        
        doc.text(\`_________________________________\`, 130, doc.lastAutoTable.finalY + 35);
        doc.text(\`Signature of person responsible for deduction of tax\`, 120, doc.lastAutoTable.finalY + 42);

        return doc;
    };

    const handleGeneratePartB = async (e) => {
        e.preventDefault();
        if (!partBEmployee) {
            toast.error('Please select an employee');
            return;
        }

        try {
            setGeneratingPartB(true);
            toast.loading('Gathering annual payroll data...', { id: 'partb' });
            
            const res = await fetch(\`/api/payroll/taxes/generate-part-b?employeeId=\${partBEmployee}&financialYear=\${partBFY}\`);
            const result = await res.json();
            
            if (!res.ok || !result.success) {
                throw new Error(result.error || 'Failed to generate Part B');
            }

            toast.loading('Drawing Official PDF...', { id: 'partb' });
            
            const { data } = result;
            const doc = drawPartBPdf(data);
            
            // Save the PDF
            doc.save(\`Form16_PartB_\${data.employee.name.replace(/ /g, '_')}_\${data.financialYear}.pdf\`);
            
            toast.success('Form 16 Part B generated and downloaded!', { id: 'partb' });

        } catch (error) {
            console.error(error);
            toast.error(error.message || 'Failed to generate Form 16 Part B', { id: 'partb' });
        } finally {
            setGeneratingPartB(false);
        }
    };
`;

    lines.splice(drawStart, bulkStart - drawStart, newCode);
    
    // Also fix the end of the file since we messed with braces
    while(lines.length > 0 && lines[lines.length-1].trim() === '}') {
        lines.pop();
    }
    
    fs.writeFileSync('src/app/(dashboard)/payroll/taxes/page.jsx', lines.join('\\n'));
    console.log('Done!');
}

fix();
