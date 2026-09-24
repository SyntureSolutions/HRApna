const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/attendance-dashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(/useState\(false\);`n\s*const \[isManualModalOpen/, 'useState(false);\n  const [isManualModalOpen');

fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed rogue backtick swallowing state hooks!");