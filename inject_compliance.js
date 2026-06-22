const fs = require('fs');
let code = fs.readFileSync('src/app/api/payroll/run/[id]/process/route.js', 'utf8');

code = code.replace("import { logActivity } from '@/lib/logger';", "import { logActivity } from '@/lib/logger';\nimport { generateAutomatedComplianceReports } from '@/lib/utils/complianceGenerator';");

const replaceTarget = "run.status = 'Completed';";
const replacement = `run.status = 'Completed';
        try {
            await generateAutomatedComplianceReports(run.month, run.year, performedBy);
            run.logs.push({ message: 'Compliance reports auto-generated.', level: 'info' });
        } catch(e) {
            console.error('Compliance Gen Error:', e);
        }`;

code = code.replace(replaceTarget, replacement);
fs.writeFileSync('src/app/api/payroll/run/[id]/process/route.js', code);
