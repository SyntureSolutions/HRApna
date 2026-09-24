const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/lib/utils/payslipPdfGenerator.js';
let content = fs.readFileSync(filePath, 'utf8');

const targetHeader = `    // --- Header ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    const orgName = employee?.jobDetails?.organizationId?.name || employee?.organization?.name || "Synture Solutions";
    doc.setTextColor(0, 0, 150); // Dark Blue/Indigo for highlighting
    doc.text(orgName, margin, yPos + 6);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text(orgName, margin, yPos + 10);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(0, 0, 0);
    const address = "First Floor, North East Block, Display Building, NAC Campus, Cyberabad, Kondapur, Hyderabad-T , 500084, India";
    doc.text(address, pageWidth / 2, yPos + 6, { align: "center" });

    yPos += 20;`;

const newHeader = `    // --- Header ---
    const orgName = employee?.jobDetails?.organizationId?.name || employee?.organization?.name || "Synture Solutions";
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 150);
    doc.text(orgName, pageWidth / 2, yPos + 6, { align: "center" });
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text("Synture Solutions", pageWidth / 2, yPos + 12, { align: "center" });
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(0, 0, 0);
    const address = "First Floor, North East Block, Display Building, NAC Campus, Cyberabad, Kondapur, Hyderabad-T , 500084, India";
    doc.text(address, pageWidth / 2, yPos + 17, { align: "center" });

    yPos += 25;`;

// Normalize endings for replacement
content = content.replace(/\r\n/g, '\n');
const targetNormalized = targetHeader.replace(/\r\n/g, '\n');

if (content.includes(targetNormalized)) {
    content = content.replace(targetNormalized, newHeader);
    content = content.replace(/\n/g, '\r\n');
    fs.writeFileSync(filePath, content, 'utf8');
    console.log("Header replaced successfully");
} else {
    console.log("Could not find target header in file");
}