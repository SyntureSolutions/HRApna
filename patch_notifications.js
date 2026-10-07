const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/api/notifications/route.js';
let content = fs.readFileSync(filePath, 'utf8');

// Ensure Organization is imported
if (!content.includes('models/crm/Organization')) {
    content = content.replace(
        'import Notification from',
        "import Organization from '@/lib/db/models/crm/Organization/organization';\nimport Notification from"
    );
    fs.writeFileSync(filePath, content, 'utf8');
    console.log("Patched MissingSchemaError");
} else {
    console.log("Organization already imported.");
}