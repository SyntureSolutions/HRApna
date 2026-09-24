const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/app/(dashboard)/layout.jsx', 'utf8');
const lines = content.split('\n');
for(let i=270; i<330; i++) {
    console.log(`${i+1}: ${lines[i]}`);
}