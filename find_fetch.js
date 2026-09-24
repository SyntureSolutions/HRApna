const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/attendance-dashboard.jsx';
const content = fs.readFileSync(filePath, 'utf8');

const lines = content.split('\n');
lines.forEach((line, index) => {
    if (line.includes('await fetch(') && line.includes('${')) {
        console.log(`${index + 1}: ${line}`);
    }
});