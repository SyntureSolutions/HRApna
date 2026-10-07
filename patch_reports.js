const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/payroll/reports/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(
    'toast.success("Payroll calculated and reports populated successfully!", { id: "payroll-calc" });',
    '// toast.success("Payroll calculated and reports populated successfully!"); // Removed to prevent sticky toast'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched payroll reports toast");