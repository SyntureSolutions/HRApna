const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/components/payroll/employee-form.jsx', 'utf8');
const lines = content.split('\n');
lines.forEach((line, index) => {
    if (line.toLowerCase().includes('personal') || line.toLowerCase().includes('bank')) {
        console.log(`${index + 1}: ${line.trim()}`);
    }
});