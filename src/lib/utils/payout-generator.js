import * as XLSX from 'xlsx';

/**
 * Utility to generate Bank Advice Excel for Salary Payout
 * Matches standard bank upload formats (HDFC, ICICI, SBI, etc.)
 * typically: Account No, Amount, Beneficiary Name, IFSC, Remarks
 */

export const generateBankAdviceExcel = (payslips) => {
    // Excel Header
    const headers = [
        "Beneficiary Name",
        "Account Number",
        "IFSC Code",
        "Amount",
        "Payment Date",
        "Remarks",
        "Email",
        "Mobile"
    ];

    const rows = payslips.map(slip => {
        const bank = slip.employee?.salaryDetails?.bankAccount || {};
        const amount = slip.netSalary || 0;
        const name = `${slip.employee?.personalDetails?.firstName || ''} ${slip.employee?.personalDetails?.lastName || ''}`.trim();
        const remarks = `Salary ${slip.month}/${slip.year}`;

        return [
            name,
            bank.accountNumber || "",
            bank.ifscCode || "",
            amount, // keep as number for Excel
            new Date().toLocaleDateString('en-GB'), // DD/MM/YYYY
            remarks,
            slip.employee?.personalDetails?.email || "",
            slip.employee?.personalDetails?.phone || ""
        ];
    });

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Bank Transfer");

    // Generate base64 string
    const base64Content = XLSX.write(workbook, { type: 'base64', bookType: 'xlsx' });

    return base64Content;
};
