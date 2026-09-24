const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/layout.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Ensure LayoutDashboard icon is imported
if (!content.includes('LayoutDashboard')) {
    content = content.replace('import {', 'import { LayoutDashboard,');
}

// Add to orgAdminNavigation
content = content.replace(
    '    const orgAdminNavigation = [\n',
    '    const orgAdminNavigation = [\n    { name: "Admin Dashboard", href: "/dashboard/org-admin", icon: LayoutDashboard },\n'
);
content = content.replace(
    '    const orgAdminNavigation = [\r\n',
    '    const orgAdminNavigation = [\r\n    { name: "Admin Dashboard", href: "/dashboard/org-admin", icon: LayoutDashboard },\r\n'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Added Admin Dashboard to Sidebar");