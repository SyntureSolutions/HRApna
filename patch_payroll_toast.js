const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/payroll/reports/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Add an ID to the toast to prevent duplicates
content = content.replace(
    'toast.success("Payroll calculated and reports populated successfully!");',
    'toast.success("Payroll calculated and reports populated successfully!", { id: "payroll-calc" });'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched payroll reports page");