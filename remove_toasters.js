const fs = require('fs');

const filesToPatch = [
    'C:/Users/Admin/hrms1/src/components/payroll/employee-form.jsx',
    'C:/Users/Admin/hrms1/src/components/payroll/employee-edit.jsx'
];

for (const filePath of filesToPatch) {
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        // Standardize line endings
        content = content.replace(/\r\n/g, '\n');
        
        // Remove <Toaster /> 
        content = content.replace(/<Toaster \/>/g, '');
        // Remove <Toaster ... /> multiline
        content = content.replace(/<Toaster[\s\S]*?\/>/g, '');
        
        // Restore line endings
        content = content.replace(/\n/g, '\r\n');
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Patched ${filePath}`);
    }
}