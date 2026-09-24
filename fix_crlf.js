const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/lib/db/models/payroll/Employee.js';
let content = fs.readFileSync(filePath, 'utf8');

// Normalize line endings
content = content.replace(/\r\n/g, '\n');

// The broken string is exactly:
//     sessionToken: {
//       type: String,
//     },
//   },
//   healthDetails: {

const targetStr = `    sessionToken: {
      type: String,
    },
  },
  healthDetails: {`;

const newStr = `    sessionToken: {
      type: String,
    },
    healthDetails: {`;

if (content.includes(targetStr)) {
    content = content.replace(targetStr, newStr);
    
    // Convert back to CRLF just in case (though git usually handles it)
    content = content.replace(/\n/g, '\r\n');
    
    fs.writeFileSync(filePath, content, 'utf8');
    console.log("Successfully fixed schema brackets.");
} else {
    console.log("Could not find the target string!");
}