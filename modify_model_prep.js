const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/lib/db/models/payroll/Employee.js';
let content = fs.readFileSync(filePath, 'utf8');

if (!content.includes('healthDetails: {')) {
    // Insert after personalDetails block or just before 'timestamps: true' if it's there
    // Or just after 'salaryDetails: {' block. I will insert it after 'bankDetails: { ... },'
    
    const insertionPoint = content.lastIndexOf('},') + 2; // this is risky
}