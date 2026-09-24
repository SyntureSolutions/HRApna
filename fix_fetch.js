const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/attendance-dashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(
    /const response = await fetch\(`\/api\/payroll\/employees\?\$\{params\}`\);/g,
    'const response = await fetch("/api/payroll/employees?" + params.toString());'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched fetch line to use string concatenation.");