const mongoose = require('mongoose');
const { PDFDocument } = require('pdf-lib');
const JSZip = require('jszip');
const fs = require('fs');

require('dotenv').config({ path: '.env.local' });

async function createTestZip() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to DB");
    
    // Find organization Apex
    const org = await mongoose.model('Organization', new mongoose.Schema({}, { strict: false }), 'organizations').findOne({ name: /Apex/i });
    
    let employees = [];
    if (org) {
        employees = await mongoose.model('Employee', new mongoose.Schema({}, { strict: false }), 'employees').find({ 'jobDetails.organizationId': org._id }).limit(5);
    } else {
        employees = await mongoose.model('Employee', new mongoose.Schema({}, { strict: false }), 'employees').find().limit(5);
    }
    
    const zip = new JSZip();
    let count = 0;
    
    for (const emp of employees) {
        // Must have a PAN that matches regex /[A-Z]{5}[0-9]{4}[A-Z]/i
        let pan = emp.personalDetails?.panNumber;
        if (!pan || !/[A-Z]{5}[0-9]{4}[A-Z]/i.test(pan)) {
            // Generate a fake valid PAN
            pan = `ABCDE${1000 + count}F`;
            // Update the employee in DB so the UI matches it
            await mongoose.model('Employee').updateOne({ _id: emp._id }, { $set: { 'personalDetails.panNumber': pan } });
        }
        
        console.log(`Creating PDF for ${emp.personalDetails?.firstName} - PAN: ${pan}`);
        
        // Create dummy PDF
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([595, 842]);
        page.drawText(`TRACES Dummy Form 16 Part A`, { x: 50, y: 800, size: 20 });
        page.drawText(`Employee Name: ${emp.personalDetails?.firstName} ${emp.personalDetails?.lastName}`, { x: 50, y: 760, size: 12 });
        page.drawText(`PAN: ${pan}`, { x: 50, y: 740, size: 12 });
        page.drawText(`This is a dummy Part A generated for testing.`, { x: 50, y: 700, size: 12 });
        
        const pdfBytes = await pdfDoc.save();
        
        // Add to zip
        zip.file(`FORM16_PARTA_${pan}_2024-25.pdf`, pdfBytes);
        count++;
    }
    
    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
    const filePath = 'C:\\Users\\Admin\\Hr-and-payroll\\Hr-Payroll-Mgt-System-1\\test_traces_part_a.zip';
    fs.writeFileSync(filePath, zipBuffer);
    
    console.log(`Zip created successfully at ${filePath}`);
    process.exit(0);
}

createTestZip().catch(err => {
    console.error(err);
    process.exit(1);
});
