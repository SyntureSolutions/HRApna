const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/components/payroll/employee-edit.jsx', 'utf8');
const lines = content.split('\n');
const idx = lines.findIndex(l => l.includes('healthDetails: {'));
if (idx !== -1) {
    for (let i = Math.max(0, idx - 5); i < idx + 10; i++) {
        console.log(`${i+1}: ${lines[i]}`);
    }
}