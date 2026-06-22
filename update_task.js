const fs = require('fs');
const filePath = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\dccc8c77-14b0-4759-8c33-5624bfe0d319\\task.md';
let md = fs.readFileSync(filePath, 'utf8');

md = md.replace('- `[ ]` **Phase 3: The "Filing & Challan" Loop**', '- `[x]` **Phase 3: The "Filing & Challan" Loop**');
md = md.replace('- `[ ]` Enhance the report detail page (`/payroll/compliance/[id]/page.jsx`).', '- `[x]` Enhance the report detail page (`/payroll/compliance/[id]/page.jsx`).');
md = md.replace('- `[ ]` Add "Download PF ECR" and "Download ESIC Excel" direct links inside their respective compliance reports.', '- `[x]` Add "Download PF ECR" and "Download ESIC Excel" direct links inside their respective compliance reports.');
md = md.replace('- `[ ]` Add a drag-and-drop Challan/Receipt upload zone.', '- `[x]` Add a drag-and-drop Challan/Receipt upload zone.');

fs.writeFileSync(filePath, md);
