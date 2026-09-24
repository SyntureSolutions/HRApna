const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/PayslipStructureSection.jsx';
let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

const idx = lines.findIndex(l => l.includes('pfApplicable = "",'));
if (idx !== -1) {
    // Insert isCompliant = false, right after pfApplicable
    lines.splice(idx + 1, 0, '    isCompliant = false,\r');
    
    // Also remove the extra \r if the file has duplicate \r\r (sometimes happens if we blindly append \r to a line that already has it)
    const cleanLines = lines.map(l => l.replace(/\r+/g, '\r'));
    
    fs.writeFileSync(filePath, cleanLines.join('\n'), 'utf8');
    console.log("Successfully added isCompliant to props.");
} else {
    console.log("Could not find pfApplicable prop.");
}