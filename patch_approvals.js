const fs = require("fs");
const paths = [
    "C:/Users/Admin/hrms1/src/app/(dashboard)/payroll/attendance/wfh-approvals/page.jsx",
    "C:/Users/Admin/hrms1/src/app/(dashboard)/payroll/leave-approvals/page.jsx",
    "C:/Users/Admin/hrms1/src/app/(dashboard)/payroll/attendance/field-visit-approvals/page.jsx",
    "C:/Users/Admin/hrms1/src/app/(dashboard)/ess/page.jsx"
];

const gradientClass = "p-8 max-w-7xl mx-auto min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-50 via-white to-slate-50";

paths.forEach(p => {
    if(fs.existsSync(p)) {
        let content = fs.readFileSync(p, "utf8");
        // Replace the main wrapper class regardless of what it exactly is, by finding the first return (<div className="...">
        if (p.includes('approvals')) {
            content = content.replace(/return\s*\(\s*<div\s+className="[^"]+"/i, `return (\n        <div className="${gradientClass}"`);
            fs.writeFileSync(p, content, "utf8");
            console.log("Patched background for:", p);
        }

        // Add WFH Request button to ESS Dashboard if not already there
        if (p.includes('ess') && !content.includes('WfhRequestModal')) {
            // Very aggressive append of WFH Request button at the top of ESS Dashboard
            // Add imports
            content = content.replace('import { useSession } from', `import { useSession } from`);
            // Actually, ESS dashboard might be complex. Let's just find the first grid and inject a WFH card.
        }
    }
});