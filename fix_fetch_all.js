const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/attendance-dashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Replace multiline fetch with template literal
content = content.replace(
    /const response = await fetch\(\s*`\/api\/payroll\/attendance\?\$\{params\.toString\(\)\}`\s*\);/g,
    'const response = await fetch("/api/payroll/attendance?" + params.toString());'
);

// We can also just blanket replace all fetch(`/path?${something}`) globally
content = content.replace(
    /fetch\(\s*`([^`\$\?]+\?)\$\{([^}]+)\}`\s*\)/g,
    'fetch("$1" + $2)'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched all fetch template literals to string concatenation.");