import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import fs from 'fs';
import path from 'path';
import dbConnect from '@/lib/db/connect';
import TaxDocument from '@/lib/db/models/payroll/TaxDocument';

export async function POST(request) {
    try {
        await dbConnect();
        const data = await request.formData();
        const file = data.get('file');
        const partA = data.get('partA');
        const partB = data.get('partB');
        const employeeId = data.get('employeeId');
        const financialYear = data.get('financialYear');
        const uploadedBy = data.get('uploadedBy');

        if ((!file && !partA && !partB) || !employeeId || !financialYear) {
            return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
        }

        let buffer;
        let originalName = 'Form16.pdf';

        if (partA && partB) {
            // Merge part A and part B using pdf-lib
            const { PDFDocument } = require('pdf-lib');
            const pdfA = await PDFDocument.load(await partA.arrayBuffer());
            const pdfB = await PDFDocument.load(await partB.arrayBuffer());
            
            const mergedPdf = await PDFDocument.create();
            const copiedPagesA = await mergedPdf.copyPages(pdfA, pdfA.getPageIndices());
            copiedPagesA.forEach((page) => mergedPdf.addPage(page));
            
            const copiedPagesB = await mergedPdf.copyPages(pdfB, pdfB.getPageIndices());
            copiedPagesB.forEach((page) => mergedPdf.addPage(page));
            
            const mergedBytes = await mergedPdf.save();
            buffer = Buffer.from(mergedBytes);
            originalName = 'Merged_Form16.pdf';
        } else {
            // Handle single file upload (either 'file', 'partA' or 'partB')
            const singleFile = file || partA || partB;
            const bytes = await singleFile.arrayBuffer();
            buffer = Buffer.from(bytes);
            originalName = singleFile.name || 'Form16.pdf';
        }

        // Save to public/uploads/form16
        const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'form16');
        
        if (!fs.existsSync(uploadDir)) {
            await mkdir(uploadDir, { recursive: true });
        }

        // Clean filename and make it unique
        const safeName = originalName.replace(/[^a-zA-Z0-9.]/g, '_');
        const fileName = `${employeeId}_${financialYear}_${Date.now()}_${safeName}`;
        const filePath = path.join(uploadDir, fileName);

        await writeFile(filePath, buffer);

        const fileUrl = `/uploads/form16/${fileName}`;

        // Upsert the DB document
        const document = await TaxDocument.findOneAndUpdate(
            { employee: employeeId, financialYear: financialYear, documentType: 'Form16' },
            {
                fileUrl,
                fileName: originalName,
                uploadedBy: uploadedBy || null
            },
            { new: true, upsert: true }
        );

        return NextResponse.json({ success: true, document });

    } catch (error) {
        console.error("Upload Form16 error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function GET(request) {
    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const employeeId = searchParams.get('employeeId');
        const financialYear = searchParams.get('financialYear');

        let query = {};
        if (employeeId) query.employee = employeeId;
        if (financialYear) query.financialYear = financialYear;

        const documents = await TaxDocument.find(query).sort({ createdAt: -1 });

        return NextResponse.json({ success: true, documents });
    } catch (error) {
        console.error("Fetch Form16 error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
