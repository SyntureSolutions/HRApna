const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/components/payroll/attendance-dashboard.jsx', 'utf8');
const lines = content.split('\n');
lines.slice(95, 115).forEach((line, index) => {
    console.log(`${index + 96}: ${line}`);
});