const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/attendance-dashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

const lines = content.split('\n');
// Find the first instance on line 41 (index 40)
if (lines[40].includes('const { user } = useSession();')) {
    lines.splice(40, 1);
} else {
    // If not exactly 41, just find the first one and delete it
    const idx = lines.findIndex(l => l.includes('const { user } = useSession();'));
    if (idx !== -1) {
        lines.splice(idx, 1);
    }
}

fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
console.log("Removed duplicate user session declaration!");