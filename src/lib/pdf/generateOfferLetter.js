import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export async function generateOfferLetterPDF({ name, companyName, jobTitle, salary }) {
    // Create a new PDFDocument
    const pdfDoc = await PDFDocument.create();
    
    // Embed standard fonts
    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const timesRomanBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Add a blank page
    const page = pdfDoc.addPage([595.28, 841.89]); // A4 size
    const { width, height } = page.getSize();
    
    const margin = 50;
    let yPosition = height - margin;

    // Helper functions for drawing text
    const drawText = (text, font, size, y, xOffset = margin, color = rgb(0, 0, 0)) => {
        page.drawText(text, { x: xOffset, y, size, font, color });
        return y - (size * 1.5);
    };
    
    const drawCenterText = (text, font, size, y, color = rgb(0, 0, 0)) => {
        const textWidth = font.widthOfTextAtSize(text, size);
        page.drawText(text, { x: (width - textWidth) / 2, y, size, font, color });
        return y - (size * 1.5);
    };

    // Header
    yPosition = drawCenterText(companyName, helveticaBoldFont, 24, yPosition, rgb(0.2, 0.2, 0.6));
    yPosition -= 20;
    
    // Title
    yPosition = drawCenterText("OFFER OF EMPLOYMENT", timesRomanBoldFont, 18, yPosition);
    yPosition -= 30;

    // Date
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    yPosition = drawText(`Date: ${today}`, timesRomanFont, 12, yPosition);
    yPosition -= 20;

    // Greeting
    yPosition = drawText(`Dear ${name},`, timesRomanBoldFont, 12, yPosition);
    yPosition -= 15;

    // Body
    const bodyText1 = `We are pleased to offer you the position of ${jobTitle} at ${companyName}.`;
    const bodyText2 = `We were highly impressed by your skills and experience, and we believe you will be a valuable addition to our team.`;
    yPosition = drawText(bodyText1, timesRomanFont, 12, yPosition);
    yPosition = drawText(bodyText2, timesRomanFont, 12, yPosition);
    yPosition -= 20;

    // Salary Details Header
    yPosition = drawText("Compensation Package:", timesRomanBoldFont, 14, yPosition);
    yPosition -= 15;

    // Salary Table
    const totalCTC = salary?.amount || 0;
    const basic = salary?.breakdown?.basic || 0;
    const hra = salary?.breakdown?.hra || 0;
    const travel = salary?.breakdown?.travelAllowance || 0;
    const other = salary?.breakdown?.otherAllowance || 0;

    const drawTableRow = (label, value, y, isBold = false) => {
        const font = isBold ? helveticaBoldFont : helveticaFont;
        page.drawText(label, { x: margin + 20, y, size: 12, font });
        
        const valueStr = `Rs. ${value.toLocaleString('en-IN')}`;
        const valueWidth = font.widthOfTextAtSize(valueStr, 12);
        page.drawText(valueStr, { x: width - margin - 50 - valueWidth, y, size: 12, font });
        return y - 20;
    };

    yPosition = drawTableRow("Basic Salary", basic, yPosition);
    yPosition = drawTableRow("House Rent Allowance (HRA)", hra, yPosition);
    yPosition = drawTableRow("Travel Allowance", travel, yPosition);
    yPosition = drawTableRow("Other Allowances", other, yPosition);
    
    // Draw line
    yPosition -= 5;
    page.drawLine({
        start: { x: margin + 20, y: yPosition },
        end: { x: width - margin - 50, y: yPosition },
        thickness: 1,
        color: rgb(0.5, 0.5, 0.5)
    });
    yPosition -= 15;
    
    yPosition = drawTableRow("Total CTC", totalCTC, yPosition, true);
    
    yPosition -= 30;

    // Closing
    const closing1 = `This offer is contingent upon the successful completion of our onboarding process and background checks.`;
    const closing2 = `By accepting this offer via the onboarding portal, you agree to the terms outlined above.`;
    
    yPosition = drawText(closing1, timesRomanFont, 12, yPosition);
    yPosition = drawText(closing2, timesRomanFont, 12, yPosition);
    yPosition -= 40;

    // Signatures
    yPosition = drawText("Sincerely,", timesRomanFont, 12, yPosition);
    yPosition -= 40;
    
    yPosition = drawText("_________________________", timesRomanFont, 12, yPosition);
    yPosition = drawText(`Human Resources`, timesRomanBoldFont, 12, yPosition);
    yPosition = drawText(`${companyName}`, timesRomanFont, 12, yPosition);

    // Serialize the PDFDocument to bytes (a Uint8Array)
    const pdfBytes = await pdfDoc.save();
    return Buffer.from(pdfBytes);
}
