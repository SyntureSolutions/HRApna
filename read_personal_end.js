const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/components/payroll/employee-form.jsx', 'utf8');
const lines = content.split('\n');
lines.slice(2640, 2675).forEach((line, index) => {
    console.log(`${index + 2641}: ${line}`);
});