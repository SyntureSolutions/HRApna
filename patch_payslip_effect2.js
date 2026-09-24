const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/PayslipStructureSection.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Normalize line endings to \n temporarily
content = content.replace(/\r\n/g, '\n');

// The exact useEffect block starts at:
//     useEffect(() => {
//         const hasPT = payslipStructure.deductions.some(
//             (d) => d.name === "Professional Tax"
//         );

const startIdx = content.indexOf('    useEffect(() => {\n        const hasPT = payslipStructure.deductions.some(\n            (d) => d.name === "Professional Tax"\n        );');

if (startIdx !== -1) {
    const endIdx = content.indexOf('    }, []);', startIdx) + 11;
    
    const oldEffect = content.substring(startIdx, endIdx);
    
    const newEffect = `    useEffect(() => {
        if (!isCompliant) return;
        const hasPT = payslipStructure.deductions.some(
            (d) => d.name === "Professional Tax" || d.name === "Professional Tax (PT)"
        );
        if (!hasPT) {
            const ptDeduction = {
                name: "Professional Tax",
                enabled: true,
                editable: false,
                calculationType: "fixed",
                percentage: 0,
                fixedAmount: 0,
            };
            onStructureChange({
                ...payslipStructure,
                deductions: [...payslipStructure.deductions, ptDeduction],
            });
        }
    }, [isCompliant]);`;

    content = content.replace(oldEffect, newEffect);
    console.log("Successfully replaced useEffect.");
} else {
    console.log("Could not find the start of useEffect block.");
}

content = content.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, content, 'utf8');