const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/employee-form.jsx';
let content = fs.readFileSync(filePath, 'utf8');

if (!content.includes('healthDetails: formData.healthDetails,')) {
    content = content.replace(
        /const submitData = \{/g,
        `const submitData = {\n        healthDetails: formData.healthDetails,`
    );
    fs.writeFileSync(filePath, content, 'utf8');
    console.log("Injected healthDetails into submitData.");
} else {
    console.log("healthDetails already in submitData.");
}