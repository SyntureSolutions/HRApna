const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/lib/db/models/payroll/Employee.js', 'utf8');
const lines = content.split('\n');
lines.slice(500, 520).forEach((line, index) => {
    console.log(`${index + 501}: ${line}`);
});