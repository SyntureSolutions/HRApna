const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/components/payroll/PayslipStructureSection.jsx', 'utf8');
const lines = content.split('\n');
const start = lines.findIndex(l => l.includes('const hasPT = payslipStructure.deductions.some('));
if (start !== -1) {
    console.log("=== RAW LINES ===");
    for (let i = start - 2; i < start + 18; i++) {
        console.log(JSON.stringify(lines[i]));
    }
}