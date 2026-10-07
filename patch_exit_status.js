const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/exit/[id]/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Fix the status condition for Stage 2
content = content.replace(
    "if (request?.status === 'Approved' || request?.status === 'Notice Period') currentStage = 2;",
    "if (['Approved', 'HR_Approved', 'Manager_Approved', 'Notice Period'].includes(request?.status)) currentStage = 2;"
);

// Also fix the button click so it explicitly pushes "HR_Approved" to generic update fallback just in case
content = content.replace(
    "body: JSON.stringify({ outcome: 'HRApprove', approvedBy: user?._id || user?.id, status: 'Approved' })",
    "body: JSON.stringify({ outcome: 'HRApprove', approvedBy: user?._id || user?.id, status: 'HR_Approved' })"
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched exit status logic");