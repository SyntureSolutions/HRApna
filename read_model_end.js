const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/lib/db/models/payroll/Employee.js', 'utf8');
const lines = content.split('\n');
const lastLines = lines.slice(Math.max(lines.length - 50, 0));
lastLines.forEach((line, index) => {
    console.log(`${lines.length - 50 + index + 1}: ${line}`);
});