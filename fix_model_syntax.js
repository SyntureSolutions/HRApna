const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/lib/db/models/payroll/Employee.js';
let content = fs.readFileSync(filePath, 'utf8');

// The faulty structure looks like this:
//   },
//   healthDetails: { ... },
//   {
//     timestamps: true,
//   }

content = content.replace(
    /  \},\n  healthDetails: \{\n    physicallyFit: \{ type: String, enum: \['Yes', 'No'\], default: 'Yes' \},\n    diseaseName: \{ type: String \},\n    diseaseLevel: \{ type: String \},\n    mentallyFit: \{ type: String, enum: \['Yes', 'No'\], default: 'Yes' \},\n    ableToSeeClearly: \{ type: String, enum: \['Yes', 'No'\], default: 'Yes' \}\n  \},\n  \{\n    timestamps: true,/g,
    `  },
  healthDetails: {
    physicallyFit: { type: String, enum: ['Yes', 'No'], default: 'Yes' },
    diseaseName: { type: String },
    diseaseLevel: { type: String },
    mentallyFit: { type: String, enum: ['Yes', 'No'], default: 'Yes' },
    ableToSeeClearly: { type: String, enum: ['Yes', 'No'], default: 'Yes' }
  }
},
{
  timestamps: true,`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed syntax error in Employee.js!");