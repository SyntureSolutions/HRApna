const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/dashboard/org-admin/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Use regex to remove all instances of RadialLinearScale, then add it exactly once in the import and once in the register
content = content.replace(/RadialLinearScale,\s*/g, '');

content = content.replace(
    'ArcElement,',
    'ArcElement,\n  RadialLinearScale,'
);

// We need to make sure we don't duplicate it if there are two ArcElement,
// Actually, let's just do a clean replace for the whole import/register block.

const cleanImport = `import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';`;

const cleanRegister = `ChartJS.register(
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);`;

// Find everything between "import { ... } from 'chart.js';" and replace it.
content = content.replace(/import\s+{\s*Chart as ChartJS[\s\S]*?from\s+'chart\.js';/, cleanImport);
content = content.replace(/ChartJS\.register\([\s\S]*?\);/, cleanRegister);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed duplicate imports");