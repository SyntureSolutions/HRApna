const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/lib/db/models/payroll/Employee.js';
let content = fs.readFileSync(filePath, 'utf8');

// The original file ended with:
//     sessionToken: {
//       type: String,
//     },
//   },
//   {
//     timestamps: true,
//   }

// Right now it looks like:
//     sessionToken: {
//       type: String,
//     },
//   },
//   healthDetails: { ... }
// },
// { timestamps: true, }

// This means line 508 `  },` closes the first argument to `new mongoose.Schema(`.
// AND THEN we have `healthDetails: {` which is outside that object, but inside the arguments list? No, `healthDetails: {` is not preceded by a comma or `{`!
// Wait! The `sessionToken` block ends with:
//     sessionToken: {
//       type: String,
//     },
//   },
// The `},` on line 508 closes the main schema object `{ ... fields ... }`.
// Wait, if it closes the schema object, then `healthDetails` should be INSIDE it.
// So we must remove the `},` on line 508 and put it AFTER `healthDetails`!

content = content.replace(
    /    sessionToken: \{\n      type: String,\n    \},\n  \},\n  healthDetails: \{/g,
    `    sessionToken: {\n      type: String,\n    },\n    healthDetails: {`
);

// We also need to fix the bottom. 
// If it is currently:
//   }
// },
// {
//   timestamps: true,

// We want it to be:
//   }
// },
// {
//   timestamps: true,
// Wait, no. If `healthDetails: { ... }` is the last field, it closes with `    }`.
// Then the schema object closes with `  },`.
// Then the options object opens with `  { timestamps: true }`.

fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed bracket structure!");