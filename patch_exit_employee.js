const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/api/exit/[id]/route.js';
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(
    'import Employee from "@/lib/db/models/Employee";',
    'import Employee from "@/lib/db/models/payroll/Employee";'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched Employee import in exit API");