const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/layout.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Ensure LogOut icon is imported from lucide-react if not already
if (!content.includes('LogOut')) {
    content = content.replace('import {', 'import { LogOut,');
}

// Add Exit Management to employeeNavigation
content = content.replace(
    '    { name: t("hrHelpdesk") || "HR Helpdesk", href: "/helpdesk", icon: MessageSquare },\n  ];',
    '    { name: t("hrHelpdesk") || "HR Helpdesk", href: "/helpdesk", icon: MessageSquare },\n    { name: "Exit Management", href: "/exit", icon: LogOut },\n  ];'
);
content = content.replace(
    '    { name: t("hrHelpdesk") || "HR Helpdesk", href: "/helpdesk", icon: MessageSquare },\r\n  ];',
    '    { name: t("hrHelpdesk") || "HR Helpdesk", href: "/helpdesk", icon: MessageSquare },\r\n    { name: "Exit Management", href: "/exit", icon: LogOut },\r\n  ];'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Added Exit Management to ESS Navigation");