const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/lib/utils/payslipPdfGenerator.js';
let content = fs.readFileSync(filePath, 'utf8');

// Replace Employee Details Table mappings
content = content.replace(/employee\?\.bankDetails\?\.bankName/g, "employee?.salaryDetails?.bankAccount?.bankName");
content = content.replace(/employee\?\.bankDetails\?\.accountNumber/g, "employee?.salaryDetails?.bankAccount?.accountNumber");
content = content.replace(/employee\?\.bankDetails\?\.panNumber/g, "employee?.salaryDetails?.panNumber");
content = content.replace(/employee\?\.bankDetails\?\.pfNumber/g, "employee?.salaryDetails?.pfNumber");
content = content.replace(/employee\?\.bankDetails\?\.uanNumber/g, "employee?.salaryDetails?.uanNumber");
content = content.replace(/employee\?\.bankDetails\?\.esiNumber/g, "employee?.salaryDetails?.esiNumber");

// Replace Earnings & Deductions Logic
const newEarningsLogic = `
    const earningsBody = [];
    let totalEarnings = 0;
    
    if (payslip.earnings && Array.isArray(payslip.earnings)) {
        payslip.earnings.forEach(e => {
            const amount = Number(e.amount) || 0;
            earningsBody.push([e.type || e.name || 'Earning', '', amount.toFixed(2)]);
            totalEarnings += amount;
        });
    }

    const deductionsBody = [];
    let totalDeductions = 0;

    if (payslip.deductions && Array.isArray(payslip.deductions)) {
        payslip.deductions.forEach(d => {
            const amount = Number(d.amount) || 0;
            deductionsBody.push([d.type || d.name || 'Deduction', amount.toFixed(2)]);
            totalDeductions += amount;
        });
    }
`;

// we need to replace everything from "const earningsBody = [];" to "if (lop > 0) { deductionsBody.push(['LOP', lop.toFixed(2)]); totalDeductions += lop; }"
// I'll use a regex block replacement
content = content.replace(/const earningsBody = \[\];[\s\S]*?if \(lop > 0\) \{ deductionsBody\.push\(\['LOP', lop\.toFixed\(2\)\]\); totalDeductions \+= lop; \}/, newEarningsLogic);

// Also TDS Details Table simulated data uses basic, hra, etc. We can just replace the whole simulated data block with dummy empty or zero if they aren't calculated
content = content.replace(/\[\'BASIC\', basic\.toFixed\(2\), \'\', basic\.toFixed\(2\), \'Income after Section 10 Exemption\'\]/, `['BASIC', (totalEarnings).toFixed(2), '', (totalEarnings).toFixed(2), 'Income after Section 10 Exemption']`);
content = content.replace(/\[\'HRA\', hra\.toFixed\(2\), \'0\.00\', hra\.toFixed\(2\), \'Profession Tax\'\]/, `['HRA', '0.00', '0.00', '0.00', 'Profession Tax']`);
content = content.replace(/\[\'CONVEYANCE\', conveyance\.toFixed\(2\), \'0\.00\', conveyance\.toFixed\(2\), \'Standard Deduction\'\]/, `['CONVEYANCE', '0.00', '0.00', '0.00', 'Standard Deduction']`);
content = content.replace(/\[\'MEDICAL ALLOWANCE\', medical\.toFixed\(2\), \'0\.00\', medical\.toFixed\(2\), \'Total VI A Deduction\'\]/, `['MEDICAL ALLOWANCE', '0.00', '0.00', '0.00', 'Total VI A Deduction']`);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched payslipPdfGenerator.js!");