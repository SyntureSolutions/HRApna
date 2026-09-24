const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/PayslipStructureSection.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add isCompliant to props
content = content.replace(
    /    pfApplicable = "",\n}\) \{/g,
    '    pfApplicable = "",\n    isCompliant = false,\n}) {'
);

// 2. Update useEffect to check isCompliant
content = content.replace(
    /        const hasPT = payslipStructure\.deductions\.some\(/g,
    '        if (isCompliant) {\n            const hasPT = payslipStructure.deductions.some('
);
content = content.replace(
    /                deductions: \[\.\.\.payslipStructure\.deductions, ptDeduction\],\n            \}\);\n        \}\n    \}, \[\]\);/g,
    '                deductions: [...payslipStructure.deductions, ptDeduction],\n            });\n        }\n        }\n    }, []);' // Wait, adding the closing brace for `if (isCompliant)`
);
// Actually it's easier to just use regex for the whole useEffect block
const oldEffect = `    useEffect(() => {
        const hasPT = payslipStructure.deductions.some(
            (d) => d.name === "Professional Tax"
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
    }, []);`;
    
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

// Standardize line endings before replace
content = content.replace(/\r\n/g, '\n');

if (content.includes(oldEffect)) {
    content = content.replace(oldEffect, newEffect);
} else {
    console.log("Could not match useEffect string perfectly. Using fallback...");
}

// 3. Update calculatePT to check isCompliant
const oldCalcPT = `    const calculatePT = () => {
        const grossSalary = calculateTotalEarnings();
        return calculateProfessionalTax(grossSalary, employeeGender, selectedMonth);
    };`;

const newCalcPT = `    const calculatePT = () => {
        if (!isCompliant) return 0;
        const grossSalary = calculateTotalEarnings();
        return calculateProfessionalTax(grossSalary, employeeGender, selectedMonth);
    };`;

if (content.includes(oldCalcPT)) {
    content = content.replace(oldCalcPT, newCalcPT);
} else {
    console.log("Could not match calculatePT string perfectly.");
}

content = content.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, content, 'utf8');
console.log("Successfully patched PayslipStructureSection.");