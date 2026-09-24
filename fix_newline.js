const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/attendance-dashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(/import MarkAttendance from "\.\/attendance\/MarkAttendance";`nimport ManualAttendanceModal from "\.\/attendance\/ManualAttendanceModal";/, `import MarkAttendance from "./attendance/MarkAttendance";\nimport ManualAttendanceModal from "./attendance/ManualAttendanceModal";`);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed bad newline literal in attendance-dashboard.jsx");