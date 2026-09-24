const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/layout.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Ensure LogOut icon is imported if not already
if (!content.includes('LogOut,')) {
    content = content.replace('import {', 'import { LogOut,');
}

// Add to hrNavigation
content = content.replace(
    '        { name: t("hrHelpdesk") || "HR Helpdesk", href: "/helpdesk", icon: MessageSquare },\n    ];',
    '        { name: t("hrHelpdesk") || "HR Helpdesk", href: "/helpdesk", icon: MessageSquare },\n        { name: "Exit Management", href: "/exit", icon: LogOut },\n    ];'
);

content = content.replace(
    '        { name: t("hrHelpdesk") || "HR Helpdesk", href: "/helpdesk", icon: MessageSquare },\r\n    ];',
    '        { name: t("hrHelpdesk") || "HR Helpdesk", href: "/helpdesk", icon: MessageSquare },\r\n        { name: "Exit Management", href: "/exit", icon: LogOut },\r\n    ];'
);

// Add to orgAdminNavigation
content = content.replace(
    '        { name: "Recruitment", href: "/recruitment", icon: Briefcase },\n        {',
    '        { name: "Recruitment", href: "/recruitment", icon: Briefcase },\n        { name: "Exit Management", href: "/exit", icon: LogOut },\n        {'
);

content = content.replace(
    '        { name: "Recruitment", href: "/recruitment", icon: Briefcase },\r\n    {',
    '        { name: "Recruitment", href: "/recruitment", icon: Briefcase },\r\n    { name: "Exit Management", href: "/exit", icon: LogOut },\r\n    {'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Navigation patched.");