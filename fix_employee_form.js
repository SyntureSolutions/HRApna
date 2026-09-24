const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/employee-form.jsx';
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(
    /setVendors\(data\.data\.map\(v => \(\{ value: v\._id, label: v\.vendorName \|\| v\.name \}\)\)\);/g,
    'const vendorsArray = Array.isArray(data) ? data : (data.data || data.vendors || []);\n        setVendors(vendorsArray.map(v => ({ value: v._id, label: v.vendorName || v.name })));'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed vendor mapping error in employee-form.jsx");