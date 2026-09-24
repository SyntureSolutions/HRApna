const fs = require('fs');

const loginPath = 'C:/Users/Admin/hrms1/src/app/api/v1/login/route.js';
let content = fs.readFileSync(loginPath, 'utf8');

// Fix JWT payload to include organizationId
content = content.replace(
  `    // Generate JWT
    const token = jwt.sign(
      { 
        id: user._id.toString(), 
        role: finalRole, 
        department: user.department || 'general', 
        organization: user.organization 
      },`,
  `    // Resolve the organizationId from the correct field based on collection
    let organizationId = null;
    if (collectionType === 'Employee') {
      organizationId = (user.jobDetails?.organizationId || user.jobDetails?.organization || user.organization || '').toString();
    } else {
      organizationId = (user.organizationId || user.organization || '').toString();
    }

    // Generate JWT
    const token = jwt.sign(
      { 
        id: user._id.toString(), 
        role: finalRole, 
        department: collectionType === 'Employee' ? (user.jobDetails?.department || 'general') : (user.department || 'general'),
        organization: organizationId,
        organizationId: organizationId,
      },`
);

fs.writeFileSync(loginPath, content, 'utf8');
console.log('Fixed JWT organizationId in login!');