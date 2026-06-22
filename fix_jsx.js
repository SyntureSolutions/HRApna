const fs = require('fs');
let code = fs.readFileSync('src/components/payroll/compliance-reports.jsx', 'utf8');

// The file literally contains: className={\`w-10... and \${getCategoryBg...
code = code.replace("className={\\`w-10 h-10 rounded-lg flex items-center justify-center border \\${getCategoryBg(report.complianceCategory)}\\`}", "className={`w-10 h-10 rounded-lg flex items-center justify-center border ${getCategoryBg(report.complianceCategory)}`}");

code = code.replace("href={\\`/payroll/compliance/\\${report._id}\\`}", "href={`/payroll/compliance/${report._id}`}");

fs.writeFileSync('src/components/payroll/compliance-reports.jsx', code);
