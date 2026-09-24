const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/exit/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Normalize line endings
content = content.replace(/\r\n/g, '\n');

// Show the button for all users (or specifically admin/hr/employee)
content = content.replace('{user?.role === "employee" && (', '{[''admin'', ''hr'', ''employee''].includes(user?.role) && (');

// Change text depending on role if possible, but for now just use "Initiate Exit"
content = content.replace('{t("submitResignation")}', '{user?.role === "employee" ? t("submitResignation") : "Initiate Exit"}');

content = content.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched ExitPage button visibility");