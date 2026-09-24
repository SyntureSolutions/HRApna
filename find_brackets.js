const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/components/payroll/attendance-dashboard.jsx', 'utf8');
const lines = content.split('\n');
lines.forEach((line, index) => {
    if (line.includes('{') && line.indexOf('{') > 50) {
        console.log(`${index + 1}: ${line}`);
    }
});