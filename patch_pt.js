const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/lib/db/models/payroll/Employee.js';
let content = fs.readFileSync(filePath, 'utf8');

const targetStr = `  const ptAmount = StatutoryCalculator.calculateProfessionalTax(grossSalary, workState, statutoryConfig);



  if (ptAmount > 0) {`;
  
const newStr = `  const ptAmount = StatutoryCalculator.calculateProfessionalTax(grossSalary, workState, statutoryConfig);



  if (ptAmount > 0 && this.isCompliant === true) {`;

// Standardize line endings before replace
content = content.replace(/\r\n/g, '\n');

if (content.includes(targetStr)) {
    content = content.replace(targetStr, newStr);
    content = content.replace(/\n/g, '\r\n');
    fs.writeFileSync(filePath, content, 'utf8');
    console.log("Successfully patched PT calculation to check isCompliant.");
} else {
    console.log("Failed to match target string. Let me try a less strict match.");
    // Fallback using Regex
    content = content.replace(
        /if \(ptAmount > 0\) \{/g,
        'if (ptAmount > 0 && this.isCompliant === true) {'
    );
    content = content.replace(/\n/g, '\r\n');
    fs.writeFileSync(filePath, content, 'utf8');
    console.log("Replaced using regex fallback.");
}