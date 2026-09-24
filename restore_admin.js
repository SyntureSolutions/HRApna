const fs = require('fs');
const dotenv = require('dotenv');
dotenv.config({ path: 'C:/Users/Admin/hrms1/.env.local' });
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
    const db = mongoose.connection.db;
    
    // The full array of default org_admin permissions
    const orgAdminModules = ["Employee Directory", "Attendance Directory", "Shift Management", "Project Management", "CRM", "User Management", "Permissions & Access", "Run Payroll (Batch)", "Payslip Generation", "Payroll Reports", "Tax Documents", "Payroll Settings", "My Portal"];
    
    await db.collection('rolepermissions').updateOne(
        { role: 'org_admin' },
        { $set: { allowedModules: orgAdminModules } },
        { upsert: true }
    );
    
    console.log("Successfully restored org_admin permissions!");
    process.exit(0);
}).catch(e => { console.error(e); process.exit(1); });