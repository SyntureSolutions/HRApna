const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/payroll/holidays/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Replace fetchHolidays logic
content = content.replace(
    /const res = await fetch\('\/api\/payroll\/settings'\);\s*const data = await res\.json\(\);\s*if \(data && !data\.error\) \{\s*setConfigId\(data\._id\);\s*setCompanyId\(data\.company\);\s*setHolidays\(data\.holidays \|\| \[\]\);\s*\}/g,
    `const res = await fetch('/api/payroll/holidays');
            const data = await res.json();
            if (data && data.success) {
                setHolidays(data.holidays || []);
            }`
);

// Replace handleSaveHoliday logic
content = content.replace(
    /let updatedHolidays = \[\.\.\.holidays\];[\s\S]*?body: JSON\.stringify\(\{ company: companyId, holidays: updatedHolidays \}\)\s*\}\);/g,
    `let res;
            if (editingHoliday) {
                res = await fetch(\`/api/payroll/holidays/\${editingHoliday._id || editingHoliday.id}\`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newHoliday)
                });
            } else {
                res = await fetch('/api/payroll/holidays', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newHoliday)
                });
            }`
);

// Replace handleDelete logic
content = content.replace(
    /const updatedHolidays = holidays\.filter\(h => h\._id !== holidayId && h\.id !== holidayId\);\s*const res = await fetch\('\/api\/payroll\/settings', \{\s*method: 'POST',\s*headers: \{ 'Content-Type': 'application\/json' \},\s*body: JSON\.stringify\(\{ company: companyId, holidays: updatedHolidays \}\)\s*\}\);/g,
    `const res = await fetch(\`/api/payroll/holidays/\${holidayId}\`, {
                method: 'DELETE'
            });
            const updatedHolidays = holidays.filter(h => h._id !== holidayId && h.id !== holidayId);`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched Holidays API Integration");