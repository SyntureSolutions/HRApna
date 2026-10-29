const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/api/payroll/holidays/route.js';
let content = fs.readFileSync(filePath, 'utf8');

// Add Organization import if not present
if (!content.includes('Organization')) {
    content = content.replace(
        'import Holiday from "@/lib/db/models/payroll/Holiday";',
        'import Holiday from "@/lib/db/models/payroll/Holiday";\nimport Organization from "@/lib/db/models/crm/organization/Organization";'
    );
}

// Add fallback logic for organizationId
const fallbackLogic = `
        let { organizationId } = body;
        if (!organizationId) {
            const firstOrg = await Organization.findOne();
            if (firstOrg) {
                body.organizationId = firstOrg._id;
            } else {
                return NextResponse.json({ success: false, error: "No organization found" }, { status: 400 });
            }
        }
        
        // In a real app, we'd verify admin role here
`;

content = content.replace(
    /const body = await request\.json\(\);[\s\S]*?\/\/ In a real app, we'd verify admin role here/g,
    `const body = await request.json();${fallbackLogic}`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched Holiday API POST route");