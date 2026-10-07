const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/login/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Restore the toast
content = content.replace(
    "// toast.success(t('loginSuccessful')); // Removed to prevent sticky toast",
    "toast.success(t('loginSuccessful'));"
);

// Remove the conflicting Toaster component from the login page UI
content = content.replace(/<Toaster position="top-center" \/>/g, "");

fs.writeFileSync(filePath, content, 'utf8');
console.log("Restored login toast and removed conflicting Toaster");