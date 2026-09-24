import jsPDF from "jspdf";
import "jspdf-autotable";

/**
 * Generates a professional PDF for a Quotation
 * @param {Object} quote - The quotation object with populated account, opportunity, and items
 */
export const generateQuotationPDF = (quote) => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const companyName = "WorkAxis CRM SOLUTIONS";
  const companyAddress = "123 Business Avenue, Suite 500\nInnovation Park, NY 10001\ncontact@workaxis.com | +1 (555) 000-1234";
  
  // Colors
  const primaryColor = [79, 70, 229]; // Indigo-600
  const secondaryColor = [30, 41, 59]; // Slate-800
  const lightGray = [241, 245, 249]; // Slate-100

  // 1. Header (Company Info)
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 40, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text(companyName, 15, 20);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(companyAddress, 15, 28);

  doc.setFontSize(30);
  doc.text("QUOTATION", 140, 25, { align: "left" });

  // 2. Quote Info Bar
  doc.setFillColor(...lightGray);
  doc.rect(0, 40, 210, 15, "F");
  
  doc.setTextColor(...secondaryColor);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(`QUOTE ID: ${quote.quoteId}`, 15, 50);
  doc.text(`DATE: ${new Date(quote.createdAt || Date.now()).toLocaleDateString()}`, 80, 50);
  doc.text(`EXPIRES: ${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}`, 145, 50);

  // 3. Client & Deal Info
  doc.setFontSize(12);
  doc.setTextColor(...primaryColor);
  doc.text("QUOTED TO:", 15, 70);
  
  doc.setTextColor(...secondaryColor);
  doc.setFont("helvetica", "bold");
  doc.text(quote.accountId?.companyName || "N/A", 15, 77);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Contact: ${quote.accountId?.contactPerson || "Primary Contact"}`, 15, 83);
  doc.text(`Email: ${quote.accountId?.email || "n/a"}`, 15, 88);

  doc.setTextColor(...primaryColor);
  doc.setFontSize(12);
  doc.text("DEAL REFERENCE:", 120, 70);
  
  doc.setTextColor(...secondaryColor);
  doc.setFont("helvetica", "bold");
  doc.text(quote.opportunityId?.dealName || "N/A", 120, 77);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Value: â‚¹${(quote.opportunityId?.dealValue || 0).toLocaleString()}`, 120, 83);

  // 4. Line Items Table
  const tableRows = quote.items.map((item, index) => [
    index + 1,
    item.description,
    `â‚¹${item.price.toLocaleString()}`,
    item.quantity,
    `â‚¹${item.discount.toLocaleString()}`,
    `â‚¹${item.total.toLocaleString()}`,
  ]);

  doc.autoTable({
    startY: 100,
    head: [["#", "Description", "Price", "Qty", "Disc.", "Total"]],
    body: tableRows,
    theme: "grid",
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 10 },
      1: { halign: "left", cellWidth: "auto" },
      2: { halign: "right", cellWidth: 30 },
      3: { halign: "center", cellWidth: 20 },
      4: { halign: "right", cellWidth: 25 },
      5: { halign: "right", cellWidth: 35 },
    },
    styles: {
      fontSize: 9,
      cellPadding: 4,
    },
  });

  // 5. Totals
  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setDrawColor(...lightGray);
  doc.line(130, finalY, 195, finalY);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Subtotal:", 140, finalY + 10);
  doc.text(`â‚¹${quote.quoteValue.toLocaleString()}`, 195, finalY + 10, { align: "right" });

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...primaryColor);
  doc.text("GRAND TOTAL:", 140, finalY + 20);
  doc.text(`â‚¹${quote.quoteValue.toLocaleString()}`, 195, finalY + 20, { align: "right" });

  // 6. Footer
  const pageHeight = doc.internal.pageSize.height;
  doc.setFillColor(...secondaryColor);
  doc.rect(0, pageHeight - 20, 210, 20, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont("helvetica", "italic");
  doc.text("Thank you for choosing WorkAxis CRM. This is a computer-generated document.", 105, pageHeight - 10, { align: "center" });

  // Save the PDF
  doc.save(`Quotation_${quote.quoteId}.pdf`);
};

