const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/employee-edit.jsx';
let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');
const idx = lines.findIndex(l => l.includes('role: "employee",'));

if (idx !== -1) {
    if (!content.includes('healthDetails: {')) {
        const initCode = `    healthDetails: {
      physicallyFit: "Yes",
      diseaseName: "",
      diseaseLevel: "",
      mentallyFit: "Yes",
      ableToSeeClearly: "Yes"
    },\r`;
        lines.splice(idx, 0, initCode);
        fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
        console.log("Successfully initialized healthDetails.");
    } else {
        console.log("healthDetails already exists.");
    }
} else {
    console.log("Could not find insertion point.");
}