const fs = require('fs');
let content = fs.readFileSync('src/app/(dashboard)/payroll/taxes/page.jsx', 'utf8');
content = content.replace(
    /\.then\(\(data\) => \{\s*if \(data\.success\) \{\s*setEmployees\(data\.data \|\| \[\]\);\s*\}\s*\}\)/g,
    '.then((data) => { if (data.employees) { setEmployees(data.employees); } else if (data.success) { setEmployees(data.data || []); } else if (Array.isArray(data)) { setEmployees(data); } })'
);
fs.writeFileSync('src/app/(dashboard)/payroll/taxes/page.jsx', content);
