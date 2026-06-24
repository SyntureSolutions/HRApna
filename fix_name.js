const fs = require('fs');
const file = 'src/app/api/leave/applications/[id]/action/route.js';
let content = fs.readFileSync(file, 'utf8');

const target = "employeeName: `${employee.firstName} ${employee.lastName}`,";
const replacement = "employeeName: `${employee.personalDetails?.firstName || ''} ${employee.personalDetails?.lastName || ''}`.trim() || 'Employee',";

if (content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync(file, content);
    console.log("Fixed employeeName");
} else {
    console.log("Target not found");
}
