const fs = require('fs');
let code = fs.readFileSync('src/lib/db/models/payroll/ComplianceReport.js', 'utf8');

const replacement = `  complianceCategory: {
    type: String,
    enum: ['PF', 'ESIC', 'PT', 'TDS', 'Other'],
    default: 'Other'
  },
  reportType: {`;

code = code.replace('  reportType: {', replacement);
fs.writeFileSync('src/lib/db/models/payroll/ComplianceReport.js', code);
