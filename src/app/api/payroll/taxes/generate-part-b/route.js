import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import Payslip from "@/lib/db/models/payroll/Payslip";
import Organization from "@/lib/db/models/crm/organization/Organization";

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get('employeeId');
    const financialYear = searchParams.get('financialYear'); // e.g., "2024-25"

    if (!employeeId || !financialYear) {
      return NextResponse.json({ success: false, error: "Employee ID and Financial Year are required" }, { status: 400 });
    }

    // Determine calendar years
    const startYear = parseInt(financialYear.split('-')[0]);
    const endYear = 2000 + parseInt(financialYear.split('-')[1]);

    const employee = await Employee.findById(employeeId).populate('jobDetails.organizationId');
    if (!employee) {
      return NextResponse.json({ success: false, error: "Employee not found" }, { status: 404 });
    }

    // Query payslips for the financial year (April of startYear to March of endYear)
    const payslips = await Payslip.find({
        employee: employeeId,
        $or: [
            { year: startYear, month: { $gte: 4 } },
            { year: endYear, month: { $lte: 3 } }
        ]
    });

    let totalGrossSalary = 0;
    let totalBasic = 0;
    let totalHra = 0;
    let totalSpecial = 0;
    let totalPF = 0;
    let totalPT = 0;
    let totalTDS = 0;

    payslips.forEach(ps => {
        totalGrossSalary += ps.grossSalary || 0;
        
        // Sum earnings
        ps.earnings.forEach(e => {
            const type = e.type.toUpperCase();
            if (type.includes('BASIC')) totalBasic += e.amount;
            else if (type.includes('HRA') || type.includes('RENT')) totalHra += e.amount;
            else totalSpecial += e.amount;
        });

        // Sum deductions
        ps.deductions.forEach(d => {
            const type = d.type.toUpperCase();
            if (type.includes('PF') || type.includes('PROVIDENT')) totalPF += d.amount;
            else if (type.includes('PT') || type.includes('PROFESSIONAL TAX')) totalPT += d.amount;
            else if (type.includes('TDS') || type.includes('INCOME TAX') || type.includes('TAX')) totalTDS += d.amount;
        });
    });

    // Tax Computation (Simplified Standard Rules)
    const standardDeduction = 50000; // Fixed Sec 16(ia)
    let incomeChargeableUnderSalaries = totalGrossSalary - standardDeduction - totalPT;
    if (incomeChargeableUnderSalaries < 0) incomeChargeableUnderSalaries = 0;

    // Chapter VI-A Deductions
    // In a real system, we'd fetch this from InvestmentDeclarations. We use PF here as 80C.
    let deduction80C = totalPF; 
    let totalChapterVIA = deduction80C;
    
    let totalTaxableIncome = incomeChargeableUnderSalaries - totalChapterVIA;
    if (totalTaxableIncome < 0) totalTaxableIncome = 0;

    // New Tax Regime Calculation (simplified approximation for demo)
    let taxOnTotalIncome = 0;
    if (totalTaxableIncome > 300000 && totalTaxableIncome <= 600000) {
        taxOnTotalIncome = (totalTaxableIncome - 300000) * 0.05;
    } else if (totalTaxableIncome > 600000 && totalTaxableIncome <= 900000) {
        taxOnTotalIncome = 15000 + (totalTaxableIncome - 600000) * 0.10;
    } else if (totalTaxableIncome > 900000 && totalTaxableIncome <= 1200000) {
        taxOnTotalIncome = 45000 + (totalTaxableIncome - 900000) * 0.15;
    } else if (totalTaxableIncome > 1200000 && totalTaxableIncome <= 1500000) {
        taxOnTotalIncome = 90000 + (totalTaxableIncome - 1200000) * 0.20;
    } else if (totalTaxableIncome > 1500000) {
        taxOnTotalIncome = 150000 + (totalTaxableIncome - 1500000) * 0.30;
    }
    
    // Rebate 87A (New Regime: Taxable income up to 7,000,000 is tax-free)
    if (totalTaxableIncome <= 700000) {
        taxOnTotalIncome = 0;
    }
    
    // Add Cess 4%
    const healthAndEducationCess = taxOnTotalIncome > 0 ? Math.round(taxOnTotalIncome * 0.04) : 0;
    const finalTaxLiability = Math.round(taxOnTotalIncome + healthAndEducationCess);

    const payload = {
        employee: {
            name: `${employee.personalDetails?.firstName} ${employee.personalDetails?.lastName}`,
            pan: employee.personalDetails?.panNumber || "PAN_NOT_AVAILABLE",
            address: employee.contactDetails?.currentAddress || "Employee Address",
            empId: employee.jobDetails?.employeeId
        },
        employer: {
            name: employee.jobDetails?.organizationId?.name || "Organization Name",
            tan: "TAN1234567A", // Usually fetched from Organization details
            pan: "PAN1234567B",
            address: employee.jobDetails?.organizationId?.address || "Employer Address"
        },
        financialYear,
        assessmentYear: `${endYear}-${endYear + 1}`,
        aggregates: {
            totalGrossSalary: Math.round(totalGrossSalary),
            totalBasic: Math.round(totalBasic),
            totalHra: Math.round(totalHra),
            totalSpecial: Math.round(totalSpecial),
            totalPT: Math.round(totalPT),
            standardDeduction: Math.round(standardDeduction),
            incomeChargeableUnderSalaries: Math.round(incomeChargeableUnderSalaries),
            deduction80C: Math.round(deduction80C),
            totalChapterVIA: Math.round(totalChapterVIA),
            totalTaxableIncome: Math.round(totalTaxableIncome),
            taxOnTotalIncome: Math.round(taxOnTotalIncome),
            healthAndEducationCess,
            finalTaxLiability,
            totalTDS: Math.round(totalTDS)
        }
    };

    return NextResponse.json({ success: true, data: payload });

  } catch (error) {
    console.error("Generate Part B Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
