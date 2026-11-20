const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/app/(dashboard)/layout.jsx');

try {
  if (!fs.existsSync(filePath)) {
    console.error(`Layout file not found at: ${filePath}`);
    process.exit(1);
  }

  let content = fs.readFileSync(filePath, 'utf8');

  // Check if link already exists
  if (content.includes('/talent/analytics')) {
    console.log('Performance Analytics link is already present in layout.jsx');
    process.exit(0);
  }

  // Ensure Target icon is imported from lucide-react
  if (!content.includes('Target')) {
    content = content.replace(/import\s*\{/, 'import { Target,');
  }

  // Match the Admin Dashboard entry regardless of newline format (\n or \r\n)
  const pattern = /(\s*\{\s*name:\s*"Admin Dashboard",\s*href:\s*"\/dashboard\/org-admin",\s*icon:\s*LayoutDashboard\s*\},?\r?\n)/;
  
  if (pattern.test(content)) {
    content = content.replace(
      pattern,
      '$1    { name: "Performance Analytics", href: "/talent/analytics", icon: Target },\n'
    );
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Successfully added Performance Analytics to sidebar navigation');
  } else {
    console.warn('Could not locate "Admin Dashboard" entry in layout.jsx to anchor new item');
  }
} catch (err) {
  console.error('Failed to update layout:', err.message);
  process.exit(1);
}