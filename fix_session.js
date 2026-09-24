const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/attendance-dashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Insert const { user } = useSession(); after const router = useRouter();
content = content.replace(
    /const router = useRouter\(\);/g,
    'const router = useRouter();\n  const { user } = useSession();'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Added user session hook to attendance-dashboard.jsx!");