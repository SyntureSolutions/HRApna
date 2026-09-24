const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/payroll/timesheets/timesheets/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(
    /import TimesheetApprovals from '@\/components\/payroll\/TimesheetApprovals';/g,
    "import TimesheetApprovals from '@/components/tasks/TimesheetApprovals';"
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed TimesheetApprovals import!");