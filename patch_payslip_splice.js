const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/PayslipStructureSection.jsx';
let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

const startIdx = lines.findIndex(l => l.includes('useEffect(() => {'));
let endIdx = -1;

for (let i = startIdx + 1; i < lines.length; i++) {
    if (lines[i].includes('}, []);')) {
        endIdx = i;
        break;
    }
}

if (startIdx !== -1 && endIdx !== -1) {
    const newLines = [
        '    useEffect(() => {',
        '        if (!isCompliant) return;',
        '        const hasPT = payslipStructure.deductions.some(',
        '            (d) => d.name === "Professional Tax" || d.name === "Professional Tax (PT)"',
        '        );',
        '        if (!hasPT) {',
        '            const ptDeduction = {',
        '                name: "Professional Tax",',
        '                enabled: true,',
        '                editable: false,',
        '                calculationType: "fixed",',
        '                percentage: 0,',
        '                fixedAmount: 0,',
        '            };',
        '            onStructureChange({',
        '                ...payslipStructure,',
        '                deductions: [...payslipStructure.deductions, ptDeduction],',
        '            });',
        '        }',
        '    }, [isCompliant]);\r' // Ensure \r is kept since the split removed \n but left \r if we didn't handle it. Wait, split('\n') leaves \r at the end of each line on Windows.
    ];
    
    // Actually, to handle \r correctly:
    const newLinesWithCR = newLines.map(l => l.endsWith('\r') ? l : l + '\r');
    
    lines.splice(startIdx, endIdx - startIdx + 1, ...newLinesWithCR);
    
    fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
    console.log("Successfully replaced useEffect using splice.");
} else {
    console.log("Could not find start or end index.");
}