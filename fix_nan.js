const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/api/payroll/run/[id]/process/route.js';
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(
    /amount: Math\.round\(c\.calculatedAmount \|\| c\.amount\)/g,
    'amount: Math.round(Number(c.calculatedAmount) || Number(c.amount) || 0)'
);

content = content.replace(
    /amount: Math\.round\(r\.amount\)/g,
    'amount: Math.round(Number(r.amount) || 0)'
);

content = content.replace(
    /amount: Math\.round\(v\.payoutAmount\)/g,
    'amount: Math.round(Number(v.payoutAmount) || 0)'
);

content = content.replace(
    /amount: Math\.round\(adHocBonus\)/g,
    'amount: Math.round(Number(adHocBonus) || 0)'
);

content = content.replace(
    /amount: Math\.round\(adHocDeduction\)/g,
    'amount: Math.round(Number(adHocDeduction) || 0)'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched earnings and deductions NaN safety.");