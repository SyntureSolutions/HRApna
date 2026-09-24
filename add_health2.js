const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/lib/db/models/payroll/Employee.js';
let content = fs.readFileSync(filePath, 'utf8');

if (!content.includes('healthDetails: {')) {
    // Find the timestamps part and insert just before it
    const replaceTarget = /  \}\,\s*\{\s*timestamps:\s*true/g;
    const newFields = `  },
  healthDetails: {
    physicallyFit: { type: String, enum: ['Yes', 'No'], default: 'Yes' },
    diseaseName: { type: String },
    diseaseLevel: { type: String },
    mentallyFit: { type: String, enum: ['Yes', 'No'], default: 'Yes' },
    ableToSeeClearly: { type: String, enum: ['Yes', 'No'], default: 'Yes' }
  },
  {
    timestamps: true`;
    
    if(content.match(replaceTarget)) {
        content = content.replace(replaceTarget, newFields);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log("Successfully added healthDetails to Employee schema.");
    } else {
        console.log("Could not find insertion point. Trying another way...");
    }
} else {
    console.log("healthDetails already exists.");
}