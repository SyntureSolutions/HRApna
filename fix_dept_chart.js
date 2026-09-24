const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/dashboard/org-admin/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Fix departmentName mapping
content = content.replace(
    'const depts = deptData.data?.map(d => d.name) ||',
    'const depts = deptData.data?.map(d => d.departmentName) ||'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed department name mapping");