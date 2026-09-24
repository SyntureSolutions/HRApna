const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/components/payroll/employee-form.jsx', 'utf8');
const lines = content.split('\n');

const start = lines.findIndex(l => l.includes('{/* Emergency Contact Card */}'));
if (start !== -1) {
    for (let i = start - 5; i < start + 5; i++) {
        console.log(`${i+1}: ${lines[i]}`);
    }
}

const start2 = lines.findIndex(l => l.includes('emergencyContact.address'));
if (start2 !== -1) {
    for (let i = start2 + 10; i < start2 + 30; i++) {
        console.log(`${i+1}: ${lines[i]}`);
    }
}