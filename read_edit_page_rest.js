const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/app/(dashboard)/payroll/employees/[id]/edit/page.jsx', 'utf8');
console.log(content.substring(1500));