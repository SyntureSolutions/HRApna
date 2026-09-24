const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/PayslipStructureSection.jsx';
let content = fs.readFileSync(filePath, 'utf8');
content = content.replace(/\r\n/g, '\n');

// Replace useEffect
const effectRegex = /useEffect\(\(\) => \{\n\s*const hasPT = payslipStructure\.deductions\.some\(\n\s*\(d\) => d\.name === "Professional Tax"\n\s*\);\n\s*if \(\!hasPT\) \{\n\s*const ptDeduction = \{\n\s*name: "Professional Tax",\n\s*enabled: true,\n\s*editable: false,\n\s*calculationType: "fixed",\n\s*percentage: 0,\n\s*fixedAmount: 0,\n\s*\};\n\s*onStructureChange\(\{\n\s*\.\.\.payslipStructure,\n\s*deductions: \[\.\.\.payslipStructure\.deductions, ptDeduction\],\n\s*\}\);\n\s*\}\n\s*\}, \[\]\);/g;

const newEffect = `useEffect(() => {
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

if (content.match(effectRegex)) {
    content = content.replace(effectRegex, newEffect);
    console.log("Effect successfully replaced!");
} else {
    console.log("Effect regex failed.");
}

content = content.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, content, 'utf8');