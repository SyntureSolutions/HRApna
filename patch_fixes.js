const fs = require('fs');
const permPath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/admin/permissions/page.jsx';
let permContent = fs.readFileSync(permPath, 'utf8');

// Normalize line endings
permContent = permContent.replace(/\r\n/g, '\n');

if (!permContent.includes('{ id: "Admin Dashboard"')) {
    permContent = permContent.replace(
        '    // Operations & Admin',
        '    // Operations & Admin\n    { id: "Admin Dashboard", label: "Admin Dashboard", category: "Operations & Admin" },'
    );
    permContent = permContent.replace(/\n/g, '\r\n');
    fs.writeFileSync(permPath, permContent, 'utf8');
    console.log("Patched permissions");
}

const dashPath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/dashboard/org-admin/page.jsx';
let dashContent = fs.readFileSync(dashPath, 'utf8');
dashContent = dashContent.replace(/\r\n/g, '\n');

// Replace Promise.all to not fail completely if one fails
dashContent = dashContent.replace(
    '        const [branchRes, deptRes, usersRes] = await Promise.all([\n          fetch("/api/crm/branches"),\n          fetch("/api/crm/departments"),\n          fetch("/api/admin/users")\n        ]);',
    `        const [branchRes, deptRes, usersRes] = await Promise.all([
          fetch("/api/crm/branches").catch(() => ({ ok: false, json: () => ({}) })),
          fetch("/api/crm/departments").catch(() => ({ ok: false, json: () => ({}) })),
          fetch("/api/admin/users").catch(() => ({ ok: false, json: () => ({ success: false }) }))
        ]);`
);

dashContent = dashContent.replace(/\n/g, '\r\n');
fs.writeFileSync(dashPath, dashContent, 'utf8');
console.log("Patched dashboard fetch");