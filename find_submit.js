const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/components/payroll/employee-form.jsx', 'utf8');
const lines = content.split('\n');
lines.forEach((line, index) => {
    if (line.includes('async (e) =>') || line.includes('function submit') || line.includes('const submit')) {
        console.log(`${index + 1}: ${line}`);
    }
});