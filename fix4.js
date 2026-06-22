const fs = require('fs');
let content = fs.readFileSync('src/app/(dashboard)/payroll/taxes/page.jsx', 'utf8');
content = content.replace('fetch("/api/payroll/employees")', 'fetch("/api/payroll/employees?limit=5000")');
fs.writeFileSync('src/app/(dashboard)/payroll/taxes/page.jsx', content);
