const fs = require('fs');

// Fix 1: Login API - use emp.role directly, save sessionToken to top-level not security.*
const loginPath = 'C:/Users/Admin/hrms1/src/app/api/v1/login/route.js';
let loginContent = fs.readFileSync(loginPath, 'utf8');

// Fix role detection - use emp.role directly
loginContent = loginContent.replace(
  `        // Determine role from employeeType or fallback
        const empType = (user.jobDetails?.employeeType || user.role || 'employee').toLowerCase();
        
        if (empType === 'admin') finalRole = 'org_admin';
        else if (empType === 'supervisor') finalRole = 'supervisor';
        else if (empType === 'hr') finalRole = 'hr';
        else finalRole = 'employee';`,
  `        // Use the role field directly from the Employee document
        const empRole = (user.role || 'employee').toLowerCase();
        if (['admin', 'org_admin', 'super_admin'].includes(empRole)) finalRole = 'org_admin';
        else if (empRole === 'supervisor') finalRole = 'supervisor';
        else if (empRole === 'hr') finalRole = 'hr';
        else finalRole = 'employee';`
);

// Fix session token save - use top-level sessionToken field, NOT security.sessionToken
loginContent = loginContent.replace(
  `await Employee.updateOne({ _id: user._id }, { $set: { 'security.sessionToken': token } });`,
  `await Employee.updateOne({ _id: user._id }, { $set: { sessionToken: token } });`
);

fs.writeFileSync(loginPath, loginContent, 'utf8');
console.log('Fixed login API role detection and sessionToken save!');

// Fix 2: Session API - look for sessionToken at top level for employees
const sessionPath = 'C:/Users/Admin/hrms1/src/app/api/v1/session/route.js';
let sessionContent = fs.readFileSync(sessionPath, 'utf8');

sessionContent = sessionContent.replace(
  `let employee = await Employee.findOne({ _id: id, $or: [{ sessionToken: token }, { 'security.sessionToken': token }] }).lean();`,
  `let employee = await Employee.findOne({ _id: id, sessionToken: token }).lean();`
);

fs.writeFileSync(sessionPath, sessionContent, 'utf8');
console.log('Fixed session API employee lookup!');