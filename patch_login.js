const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/login/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Remove the toast.success line
content = content.replace("toast.success(t('loginSuccessful'));", "// toast.success(t('loginSuccessful')); // Removed to prevent sticky toast");

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched login page");