const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/api/exit/[id]/route.js';
let content = fs.readFileSync(filePath, 'utf8');

// Add payslipStructure and leaveQuotas to the populate list
content = content.replace(
    'populate("employee", "personalDetails jobDetails");',
    'populate("employee", "personalDetails jobDetails payslipStructure leaveQuotas");'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched exit API populate");