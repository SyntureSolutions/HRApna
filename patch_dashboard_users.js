const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/dashboard/org-admin/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Fix usersData.users to usersData.data
content = content.replace(/usersData\.users/g, 'usersData.data');

// Add PolarArea to ChartJS register
if (!content.includes('RadialLinearScale')) {
    content = content.replace('ArcElement,', 'ArcElement,\n  RadialLinearScale,');
    content = content.replace('ArcElement,', 'ArcElement,\n  RadialLinearScale,'); // register block
}

// Add PolarArea to react-chartjs-2 imports
if (!content.includes('PolarArea')) {
    content = content.replace('Doughnut, Line, Bar', 'Doughnut, Line, Bar, PolarArea');
}

// Change Doughnut to PolarArea for role distribution
content = content.replace('<Doughnut ', '<PolarArea ');

// Ensure RadialLinearScale is imported from chart.js
if (!content.includes('RadialLinearScale')) {
    content = content.replace('ArcElement,', 'ArcElement,\n  RadialLinearScale,');
}
content = content.replace(
    `import {\n  Chart as ChartJS,\n  CategoryScale,\n  LinearScale,\n  PointElement,\n  LineElement,\n  BarElement,\n  ArcElement,\n  Title,\n  Tooltip,\n  Legend,\n  Filler\n} from 'chart.js';`,
    `import {\n  Chart as ChartJS,\n  CategoryScale,\n  LinearScale,\n  RadialLinearScale,\n  PointElement,\n  LineElement,\n  BarElement,\n  ArcElement,\n  Title,\n  Tooltip,\n  Legend,\n  Filler\n} from 'chart.js';`
);

content = content.replace(
    `ChartJS.register(\n  CategoryScale,\n  LinearScale,\n  PointElement,\n  LineElement,\n  BarElement,\n  ArcElement,\n  Title,\n  Tooltip,\n  Legend,\n  Filler\n);`,
    `ChartJS.register(\n  CategoryScale,\n  LinearScale,\n  RadialLinearScale,\n  PointElement,\n  LineElement,\n  BarElement,\n  ArcElement,\n  Title,\n  Tooltip,\n  Legend,\n  Filler\n);`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Patched usersData and added PolarArea");