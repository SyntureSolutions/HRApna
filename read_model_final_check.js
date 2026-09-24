const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/lib/db/models/payroll/Employee.js', 'utf8');
const lines = content.split('\n');
lines.slice(490, 520).forEach((line, index) => {
    console.log(`${index + 491}: ${line}`);
});