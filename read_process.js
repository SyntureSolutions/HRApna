const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/app/api/payroll/run/[id]/process/route.js', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(245, 275).join('\n'));