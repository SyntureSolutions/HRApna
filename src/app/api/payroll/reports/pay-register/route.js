import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import { PayrollProcessingEngine } from '@/lib/services/payrollEngine';

import jwt from 'jsonwebtoken';

export const dynamic = 'force-dynamic';

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key_change_me";

export async function GET(req) {
  try {
    await dbConnect();
    
    const token = req.cookies.get("authToken")?.value;
    if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return NextResponse.json({ success: false, error: "Invalid session" }, { status: 401 });
    }
    
    const organizationId = decoded.organization;

    const { searchParams } = new URL(req.url);
    const month = parseInt(searchParams.get('month')) || 2;
    const year = parseInt(searchParams.get('year')) || 2026;

    const payrollRows = await PayrollProcessingEngine.processMonthlyPayroll(month, year, organizationId);
    
    // Aggregation of Pay Register Fields
    let totalBasic = 0;
    let totalHra = 0;
    let totalEdu = 0;
    let totalPersonal = 0;
    let totalStipend = 0;
    let totalFuel = 0;
    let totalDriver = 0;
    let totalLta = 0;
    let totalBonus = 0;
    let totalLeaveEncashment = 0;
    let totalMisc = 0;
    let totalMiscNonTaxable = 0;
    let totalNoticePayReimb = 0;
    let totalP4p = 0;
    let totalPerksOnShares = 0;
    let totalSpecialAllowance = 0;

    let totalCanteen = 0;
    let totalCoOperative = 0;
    let totalEspp = 0;
    let totalEsi = 0;
    let totalIncomeTax = 0;
    let totalMiscDeduction = 0;
    let totalPf = 0;
    let totalPt = 0;
    let totalSalaryAdvance = 0;
    let totalTransport = 0;
    let totalOtherDeduction = 0;
    let totalNoticePayRecovery = 0;
    let totalLwf = 0;
    let totalVpf = 0;

    payrollRows.forEach(r => {
      totalBasic += r.BASIC_AMT || 0;
      totalHra += r.HRA_AMT || 0;
      totalEdu += r.EDUCATION_ALLOW_AMT || 0;
      totalPersonal += r.PERSONAL_ALLOW_AMT || 0;
      totalStipend += r.STIPEND_AMT || 0;
      totalFuel += r.FUEL_AMT || 0;
      totalDriver += r.DRIVER_AMT || 0;
      totalLta += r.LTA_AMT || 0;
      totalBonus += r.BONUS_AMT || 0;
      totalLeaveEncashment += r.LEAVE_ENCASHMENT_AMT || 0;
      totalMisc += r.MISC_EARNINGS_AMT || 0;
      totalNoticePayReimb += r.NOTICE_PAY_REIMBURSEMENT_AMT || 0;
      totalP4p += r.P4P_AMT || 0;
      totalSpecialAllowance += r.SPECIAL_ALLOW_AMT || 0;
      
      // Deductions
      totalPf += r.TOTAL_DEDUCTIONS_AMT - r.PROFESSIONAL_TAX_AMT - r.TAX_DEDUCTION_AMT - (r.NET_PAY_AMT < 21000 ? Math.ceil(r.GROSS_INCOME_AMT * 0.0075) : 0); // Pf approximation
      totalPt += r.PROFESSIONAL_TAX_AMT || 0;
      totalLwf += r.NET_PAY_AMT ? 12 : 0;
      totalIncomeTax += r.TAX_DEDUCTION_AMT || 0;
      totalEsi += r.NET_PAY_AMT < 21000 ? Math.ceil(r.GROSS_INCOME_AMT * 0.0075) : 0;
    });

    const grossEarnings = totalBasic + totalHra + totalEdu + totalPersonal + totalStipend + totalFuel +
                          totalDriver + totalLta + totalBonus + totalLeaveEncashment + totalMisc +
                          totalMiscNonTaxable + totalNoticePayReimb + totalP4p + totalPerksOnShares + totalSpecialAllowance;

    const grossDeductions = totalCanteen + totalCoOperative + totalEspp + totalEsi + totalIncomeTax +
                            totalMiscDeduction + totalPf + totalPt + totalSalaryAdvance + totalTransport +
                            totalOtherDeduction + totalNoticePayRecovery + totalLwf + totalVpf;

    const netSalaryPayable = grossEarnings - grossDeductions; // Rounding off assumed 0.00

    const monthLabel = new Date(year, month - 1, 1).toLocaleString('default', { month: 'long' });

    return NextResponse.json({
      success: true,
      header: {
        title: `Pay Summary for the Month of ${monthLabel} - ${year}`,
        company: "ABC India Pvt Ltd",
        employeeCount: payrollRows.length
      },
      earnings: {
        basic: totalBasic,
        hra: totalHra,
        educationAllowance: totalEdu,
        personalAllowance: totalPersonal,
        stipend: totalStipend,
        fuel: totalFuel,
        driver: totalDriver,
        lta: totalLta,
        bonus: totalBonus,
        leaveEncashment: totalLeaveEncashment,
        miscEarnings: totalMisc,
        miscEarningNotTaxable: totalMiscNonTaxable,
        noticePayReimbursement: totalNoticePayReimb,
        p4p: totalP4p,
        perksOnShares: totalPerksOnShares,
        specialAllowance: totalSpecialAllowance,
        totalGrossEarnings: grossEarnings
      },
      deductions: {
        canteen: totalCanteen,
        coOperative: totalCoOperative,
        employeesStockPP: totalEspp,
        esi: totalEsi,
        incomeTax: totalIncomeTax,
        miscDeduction: totalMiscDeduction,
        pf: totalPf,
        pt: totalPt,
        salaryAdvance: totalSalaryAdvance,
        transportDeduction: totalTransport,
        otherDeduction: totalOtherDeduction,
        noticePayRecovery: totalNoticePayRecovery,
        lwf: totalLwf,
        vpf: totalVpf,
        totalGrossDeductions: grossDeductions
      },
      final: {
        grossEarnings,
        grossDeductions,
        roundingOff: 0.00,
        netSalaryPayable
      }
    });
  } catch (error) {
    console.error("Pay Register API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
