const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/employee-form.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Fix the check for hasPT
content = content.replace(
    /const hasPT = updatedDeductions.some\(d => d\.name === "Professional Tax"\);/g,
    'const hasPT = updatedDeductions.some(d => d.name === "Professional Tax" || d.name === "Professional Tax (PT)");'
);

// Fix the filter for removing PT
content = content.replace(
    /updatedDeductions = updatedDeductions\.filter\(d => d\.name !== "Professional Tax"\);/g,
    'updatedDeductions = updatedDeductions.filter(d => d.name !== "Professional Tax" && d.name !== "Professional Tax (PT)");'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed PT filtering bug in employee-form!");