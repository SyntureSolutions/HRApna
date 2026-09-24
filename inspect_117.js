const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/components/payroll/attendance-dashboard.jsx', 'utf8');
const lines = content.split('\n');
const line117 = lines[116];
console.log("LINE 117:");
console.log(line117);
console.log("LENGTH:", line117.length);
console.log("CHARS:");
for(let i=0; i<line117.length; i++) {
    console.log(i + ": " + line117[i] + " (" + line117.charCodeAt(i) + ")");
}