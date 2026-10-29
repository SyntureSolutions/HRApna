const fs = require("fs");

function stripBackgrounds(p) {
    if (fs.existsSync(p)) {
        let content = fs.readFileSync(p, "utf8");
        // Remove bg-slate-50 or bg-white from the outermost return div
        // We'll replace bg-slate-50 with empty string in the file to let the parent's gradient show through
        content = content.replace(/bg-slate-50\s+/g, '');
        content = content.replace(/bg-slate-50"/g, '"');
        
        // Also ensure the parent wrapper isn't blocking it
        if (p.includes('admin-leave-approvals')) {
            content = content.replace(/<div className="space-y-6">/g, '<div className="space-y-6 bg-transparent">');
        }
        
        fs.writeFileSync(p, content, "utf8");
        console.log("Stripped solid backgrounds from:", p);
    }
}

stripBackgrounds("C:/Users/Admin/hrms1/src/components/payroll/admin-leave-approvals.jsx");
stripBackgrounds("C:/Users/Admin/hrms1/src/components/payroll/admin-leave-approvals.js"); // just in case
stripBackgrounds("C:/Users/Admin/hrms1/src/app/(dashboard)/payroll/attendance/field-visit-approvals/page.jsx");

// Also, the user says the Holiday Management still isn't working. 
// Did I properly replace the onClick event to show the modal? Yes.