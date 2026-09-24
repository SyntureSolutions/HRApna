const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/layout.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Ensure Target icon is imported
if (!content.includes('Target')) {
    content = content.replace('import {', 'import { Target,');
}

// Add to orgAdminNavigation
if (!content.includes('/talent/analytics')) {
    content = content.replace(
        '    { name: "Admin Dashboard", href: "/dashboard/org-admin", icon: LayoutDashboard },\n',
        '    { name: "Admin Dashboard", href: "/dashboard/org-admin", icon: LayoutDashboard },\n    { name: "Performance Analytics", href: "/talent/analytics", icon: Target },\n'
    );
    content = content.replace(
        '    { name: "Admin Dashboard", href: "/dashboard/org-admin", icon: LayoutDashboard },\r\n',
        '    { name: "Admin Dashboard", href: "/dashboard/org-admin", icon: LayoutDashboard },\r\n    { name: "Performance Analytics", href: "/talent/analytics", icon: Target },\r\n'
    );
}

fs.writeFileSync(filePath, content, 'utf8');
console.log("Added Performance Analytics to Sidebar");