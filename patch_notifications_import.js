const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/api/notifications/route.js';
let content = fs.readFileSync(filePath, 'utf8');

// Fix the import typo
content = content.replace(
    "import Organization from '@/lib/db/models/crm/Organization/organization';",
    'import Organization from "@/lib/db/models/Organization";'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed import in notifications API");