const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/attendance-dashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Replace any occurrence of `${params.toString()}` that might be commented out with a safe string
content = content.replace(/\$\{params\.toString\(\)\}/g, '"+params.toString()+"');

// Replace any remaining `${` that might be inside a JS comment or JSX text
// But be careful not to break valid template literals if there are any left.
// Actually, I'll just find the exact block and replace it.
content = content.replace(/\/\/\s*`/g, '// "');

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched commented out template literals.");