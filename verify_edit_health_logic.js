const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/components/payroll/employee-edit.jsx', 'utf8');
const lines = content.split('\n');
const start = lines.findIndex(l => l.includes('Health & Fitness Details Card'));
if (start !== -1) {
    for (let i = start + 18; i < start + 35; i++) {
        console.log(`${i+1}: ${lines[i]}`);
    }
}