const fs = require('fs');

const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/payroll/holidays/page.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Replace Calendar import from lucide-react with CalendarIcon
content = content.replace(/import \{\s*[\s\S]*?Calendar,\s*[\s\S]*?\} from "lucide-react";/, (match) => {
    return match.replace('Calendar,', 'Calendar as CalendarIcon,');
});

// If the previous regex didn't catch it because it's the first or last item without a comma:
if (!content.includes('Calendar as CalendarIcon')) {
    content = content.replace(/Calendar,/g, 'Calendar as CalendarIcon,');
}

// Replace usage of <Calendar className="..." /> with <CalendarIcon className="..." /> but NOT the <Calendar onChange={...} /> from react-calendar
// Look for lucide-react typical usage like <Calendar className="w-4 h-4 mr-2" />
content = content.replace(/<Calendar className="([^"]*)" \/>/g, (match, p1) => {
    if (p1.includes('w-') || p1.includes('h-') || p1.includes('text-')) {
        return `<CalendarIcon className="${p1}" />`;
    }
    return match;
});
content = content.replace(/<Calendar className="([^"]*)"\s*\/>/g, (match, p1) => {
     if (p1.includes('w-') || p1.includes('h-') || p1.includes('text-')) {
        return `<CalendarIcon className="${p1}" />`;
    }
    return match;
});


fs.writeFileSync(filePath, content, 'utf8');
console.log("Replaced Calendar with CalendarIcon successfully.");