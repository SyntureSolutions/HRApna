const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/modals/CreateExitRequestModal.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Normalize line endings
content = content.replace(/\r\n/g, '\n');

// Update API endpoint
content = content.replace("fetch('/api/employees')", "fetch('/api/payroll/employees')");

content = content.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched API endpoint in Modal");