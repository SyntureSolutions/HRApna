const fs = require('fs');
const content = fs.readFileSync('C:/Users/Admin/hrms1/src/app/(dashboard)/layout.jsx', 'utf8');
if (content.includes('Exit Management')) {
    console.log("Success! Exit Management found in layout.jsx");
} else {
    console.log("Failed. String not found.");
}