const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/api/exit/[id]/route.js';
let content = fs.readFileSync(filePath, 'utf8');

if (!content.includes('Employee.findByIdAndUpdate')) {
    // Add User and Employee imports
    content = content.replace(
        'import ExitRequest from "@/lib/db/models/ExitRequest";',
        'import ExitRequest from "@/lib/db/models/ExitRequest";\nimport Employee from "@/lib/db/models/Employee";\nimport User from "@/lib/db/models/User";'
    );
    
    // Add logic to deactivate
    const deactivateLogic = `
        // Save any other fields passed directly
        if (body.lastWorkingDate) exitRequest.lastWorkingDate = body.lastWorkingDate;
        if (body.fnfStatus) exitRequest.fnfStatus = body.fnfStatus;

        await exitRequest.save();
        
        // Deactivate employee if F&F is completed
        if (body.status === 'Completed') {
            try {
                await Employee.findByIdAndUpdate(exitRequest.employee, { employmentStatus: 'Exited' });
                // If there's a reference to User, we should update it. Often we can find User by employee ID.
                await User.findOneAndUpdate({ employeeId: exitRequest.employee }, { status: 'Inactive', isActive: false });
            } catch (err) {
                console.error("Failed to deactivate employee:", err);
            }
        }
`;
    content = content.replace(
        '        // Save any other fields passed directly\r\n        if (body.lastWorkingDate) exitRequest.lastWorkingDate = body.lastWorkingDate;\r\n        if (body.fnfStatus) exitRequest.fnfStatus = body.fnfStatus;\r\n\r\n        await exitRequest.save();',
        deactivateLogic
    );
    
    // Also try Unix line endings if Windows fails
    content = content.replace(
        '        // Save any other fields passed directly\n        if (body.lastWorkingDate) exitRequest.lastWorkingDate = body.lastWorkingDate;\n        if (body.fnfStatus) exitRequest.fnfStatus = body.fnfStatus;\n\n        await exitRequest.save();',
        deactivateLogic
    );

    fs.writeFileSync(filePath, content, 'utf8');
    console.log("Patched exit API with deactivation logic");
} else {
    console.log("Deactivation logic already present");
}