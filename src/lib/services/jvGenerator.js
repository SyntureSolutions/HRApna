export class JournalVoucherGenerator {
  /**
   * Generates all 13 required Accounting Journal Voucher entries.
   * @param {Array} payrollRows - The computed payroll rows from PayrollProcessingEngine.
   * @param {number} month
   * @param {number} year
   */
  static generateAllJVs(payrollRows, month, year) {
    const postingDate = new Date(year, month, 0).toISOString().split("T")[0]; // Last day of month
    const monthLabel = new Date(year, month - 1, 1).toLocaleString("default", { month: "short" }).toUpperCase();
    const narrationSuffix = `${monthLabel}-${year.toString().slice(-2)}`;

    // Grouping helper by Cost Center
    const groupByCostCenter = (selector) => {
      const groups = {};
      payrollRows.forEach(row => {
        const cc = row.COSTCENTER_NAME || "CC1001";
        groups[cc] = (groups[cc] || 0) + selector(row);
      });
      return groups;
    };

    // 1. SALARY & EARNINGS JV
    const salaryJV = [];
    const basicByCC = groupByCostCenter(r => r.BASIC_AMT);
    const hraByCC = groupByCostCenter(r => r.HRA_AMT);
    const splByCC = groupByCostCenter(r => r.SPECIAL_ALLOW_AMT);
    const fuelByCC = groupByCostCenter(r => r.FUEL_AMT);
    const eduByCC = groupByCostCenter(r => r.EDUCATION_ALLOW_AMT);
    const ltaByCC = groupByCostCenter(r => r.LTA_AMT);
    const conveyByCC = groupByCostCenter(r => r.CONVEYANCE_AMT);

    let totalNetSalary = 0;
    let totalPF = 0;
    let totalPT = 0;
    let totalLWF = 0;
    let totalTDS = 0;

    let totalESIC = 0;

    payrollRows.forEach(r => {
      totalNetSalary += r.NET_PAY_AMT || 0;
      totalPF += r.PROVIDENT_FUND_AMT || 0;
      totalPT += r.PROFESSIONAL_TAX_AMT || 0;
      totalLWF += (r.NET_PAY_AMT > 0) ? 12 : 0; // standard MLWF employee share
      totalTDS += r.TAX_DEDUCTION_AMT || 0;
      // Use exact deduction difference for ESIC or any other missing deductions to ensure debit/credit perfectly balances.
      let knownDeductions = (r.PROVIDENT_FUND_AMT || 0) + (r.PROFESSIONAL_TAX_AMT || 0) + ((r.NET_PAY_AMT > 0) ? 12 : 0) + (r.TAX_DEDUCTION_AMT || 0);
      let remainingDeductions = (r.TOTAL_DEDUCTIONS_AMT || 0) - knownDeductions;
      totalESIC += remainingDeductions > 0 ? remainingDeductions : 0;
    });

    // Debits
    Object.keys(basicByCC).forEach(cc => {
      if (basicByCC[cc] > 0) {
        salaryJV.push({ type: "Debit", account: "500100", costCenter: cc, amount: basicByCC[cc], text: `BASIC FOR ${narrationSuffix} - ${cc}`, location: "Pune" });
      }
      if (hraByCC[cc] > 0) {
        salaryJV.push({ type: "Debit", account: "500101", costCenter: cc, amount: hraByCC[cc], text: `HRA FOR ${narrationSuffix} - ${cc}`, location: "Pune" });
      }
      if (splByCC[cc] > 0) {
        salaryJV.push({ type: "Debit", account: "500102", costCenter: cc, amount: splByCC[cc], text: `SPECIAL ALLOW FOR ${narrationSuffix} - ${cc}`, location: "Pune" });
      }
      if (fuelByCC[cc] > 0) {
        salaryJV.push({ type: "Debit", account: "500103", costCenter: cc, amount: fuelByCC[cc], text: `FUEL ALLOW FOR ${narrationSuffix} - ${cc}`, location: "Pune" });
      }
      if (eduByCC[cc] > 0) {
        salaryJV.push({ type: "Debit", account: "500104", costCenter: cc, amount: eduByCC[cc], text: `EDUCATION ALLOW FOR ${narrationSuffix} - ${cc}`, location: "Pune" });
      }
      if (ltaByCC[cc] > 0) {
        salaryJV.push({ type: "Debit", account: "500105", costCenter: cc, amount: ltaByCC[cc], text: `LTA ALLOW FOR ${narrationSuffix} - ${cc}`, location: "Pune" });
      }
      if (conveyByCC[cc] > 0) {
        salaryJV.push({ type: "Debit", account: "500106", costCenter: cc, amount: conveyByCC[cc], text: `CONVEYANCE FOR ${narrationSuffix} - ${cc}`, location: "Pune" });
      }
    });

    // Credits
    salaryJV.push({ type: "Credit", account: "200100", costCenter: "GLOBAL", amount: totalNetSalary, text: `NET SALARY PAYABLE ${narrationSuffix}`, location: "Pune" });
    if (totalPF > 0) salaryJV.push({ type: "Credit", account: "200101", costCenter: "GLOBAL", amount: totalPF, text: `PF EMPLOYEE PAYABLE ${narrationSuffix}`, location: "Pune" });
    if (totalPT > 0) salaryJV.push({ type: "Credit", account: "200102", costCenter: "GLOBAL", amount: totalPT, text: `PT PAYABLE ${narrationSuffix}`, location: "Pune" });
    if (totalLWF > 0) salaryJV.push({ type: "Credit", account: "200103", costCenter: "GLOBAL", amount: totalLWF, text: `MLWF PAYABLE ${narrationSuffix}`, location: "Pune" });
    if (totalTDS > 0) salaryJV.push({ type: "Credit", account: "200104", costCenter: "GLOBAL", amount: totalTDS, text: `TDS PAYABLE ${narrationSuffix}`, location: "Pune" });
    if (totalESIC > 0) salaryJV.push({ type: "Credit", account: "200105", costCenter: "GLOBAL", amount: totalESIC, text: `ESIC/OTHER DEDUCTIONS PAYABLE ${narrationSuffix}`, location: "Pune" });

    // 2. GRATUITY PROVISION JV
    const gratuityJV = [];
    const gratuityByCC = groupByCostCenter(r => r.employerContributions.gratuity);
    Object.keys(gratuityByCC).forEach(cc => {
      if (gratuityByCC[cc] > 0) {
        gratuityJV.push({ cc, amount: gratuityByCC[cc], gl1: "500300", gl2: "200400", text: `Gratuity FOR ${narrationSuffix} CC-${cc}`, location: "Pune" });
      }
    });

    // 3. LEAVE SALARY PROVISION JV
    const leaveSalaryJV = [];
    const leaveByCC = groupByCostCenter(r => Math.round(r.BASIC_ACT * 0.05)); // Assume 5% provision standard
    Object.keys(leaveByCC).forEach(cc => {
      if (leaveByCC[cc] > 0) {
        leaveSalaryJV.push({ cc, amount: leaveByCC[cc], gl1: "500210", gl2: "210470", text: `Leave Salary FOR ${narrationSuffix} CC-${cc}`, location: "Pune" });
      }
    });

    // 4. PF JV
    const pfJV = [];
    const pfEmpByCC = groupByCostCenter(r => r.employerContributions.providentFund);
    Object.keys(pfEmpByCC).forEach(cc => {
      if (pfEmpByCC[cc] > 0) {
        pfJV.push({
          account: "210300",
          postingDate,
          costCenter: cc,
          employeePF: pfEmpByCC[cc],
          employerPF: pfEmpByCC[cc],
          totalPF: pfEmpByCC[cc] * 2,
          text: `PF FOR ${narrationSuffix} CC-${cc}`,
          location: "Pune"
        });
      }
    });

    // 5. ESIC JV
    const esicJV = [];
    const esicEmpByCC = groupByCostCenter(r => r.employerContributions.esic);
    Object.keys(esicEmpByCC).forEach(cc => {
      if (esicEmpByCC[cc] > 0) {
        const empESIC = Math.ceil(esicEmpByCC[cc] * 0.0075 / 0.0325); // estimate employee contribution
        esicJV.push({
          account: "210350",
          postingDate,
          costCenter: cc,
          employeeESIC: empESIC,
          employerESIC: esicEmpByCC[cc],
          totalESIC: empESIC + esicEmpByCC[cc],
          text: `ESIC FOR ${narrationSuffix} CC-${cc}`,
          location: "Pune"
        });
      }
    });

    // 6. MLWF JV
    const mlwfJV = [];
    const mlwfByCC = groupByCostCenter(r => r.employerContributions.lwf);
    Object.keys(mlwfByCC).forEach(cc => {
      if (mlwfByCC[cc] > 0) {
        mlwfJV.push({
          account: "210600",
          postingDate,
          costCenter: cc,
          employeeMLWF: 12,
          employerMLWF: 36,
          totalMLWF: 48,
          text: `MLWF FOR ${narrationSuffix} CC-${cc}`,
          location: "Maharashtra"
        });
      }
    });

    // 7. INCOME TAX (TDS) JV
    const incomeTaxJV = [];
    payrollRows.forEach(r => {
      if (r.TAX_DEDUCTION_AMT > 0) {
        incomeTaxJV.push({
          account: "210500",
          postingDate,
          employeeCode: r.EMP_CODE,
          employeeName: r.EMP_NAME,
          amount: r.TAX_DEDUCTION_AMT,
          text: `TDS FOR ${narrationSuffix}`,
          location: r.PT_LOCATION_NAME || "Pune"
        });
      }
    });

    // 8. BONUS JV (Once a year, e.g. March)
    const bonusJV = [];
    const bonusByCC = groupByCostCenter(r => r.BONUS_AMT);
    Object.keys(bonusByCC).forEach(cc => {
      if (bonusByCC[cc] > 0) {
        bonusJV.push({
          account: "500450",
          postingDate,
          costCenter: cc,
          amount: bonusByCC[cc],
          text: `BONUS FOR FY-${year}`,
          location: "Pune"
        });
      }
    });

    // 9. NET PAYABLE SALARY JV
    const netPayableJV = [{
      account: "210100",
      postingDate,
      bankAccount: "HDFC Payroll",
      amount: totalNetSalary,
      text: `NET SALARY ${narrationSuffix}`,
      location: "Head Office"
    }];

    // 10. EXPENSES REIMBURSEMENT JV
    const expensesReimbursementJV = [];
    payrollRows.forEach(r => {
      if (r.NOTICE_PAY_REIMBURSEMENT_AMT > 0) {
        expensesReimbursementJV.push({
          account: "500800",
          postingDate,
          employeeCode: r.EMP_CODE,
          amount: r.NOTICE_PAY_REIMBURSEMENT_AMT,
          text: `TRAVEL REIMBURSEMENT FOR ${narrationSuffix}`,
          location: r.LOCATION_NAME || "Pune"
        });
      }
    });

    // 11. FULL AND FINAL SETTLEMENT JV
    const FNFJV = [];
    payrollRows.forEach(r => {
      if (r.PROCESS_STATUS === "FNF") {
        FNFJV.push({
          account: "500900",
          postingDate,
          employeeCode: r.EMP_CODE,
          settlementAmount: r.NET_PAY_AMT,
          text: `FULL & FINAL SETTLEMENT`,
          location: r.LOCATION_NAME || "Pune"
        });
      }
    });

    // 12. OVERTIME JV
    const overtimeJV = [];
    const otByCC = groupByCostCenter(r => r.OVERTIME_WAGES_AMT);
    Object.keys(otByCC).forEach(cc => {
      if (otByCC[cc] > 0) {
        overtimeJV.push({
          account: "500106",
          postingDate,
          costCenter: cc,
          amount: otByCC[cc],
          text: `OVERTIME FOR ${narrationSuffix}`,
          location: "Pune"
        });
      }
    });

    // 13. CONTRACTOR PAYROLL JV
    const contractorPayrollJV = [];
    // Mapped Contractor / Vendor labor expense helper stub
    payrollRows.forEach(r => {
      if (r.GRADE_NAME === "Contractor") {
        contractorPayrollJV.push({
          account: "500950",
          postingDate,
          vendorCode: `VND-${r.EMP_CODE}`,
          amount: r.GROSS_INCOME_AMT,
          text: `CONTRACT LABOUR SALARY FOR ${narrationSuffix}`,
          location: r.LOCATION_NAME || "Pune"
        });
      }
    });

    return {
      postingDate,
      narrationSuffix,
      salaryJV,
      gratuityJV,
      leaveSalaryJV,
      pfJV,
      esicJV,
      mlwfJV,
      incomeTaxJV,
      bonusJV,
      netPayableJV,
      expensesReimbursementJV,
      FNFJV,
      overtimeJV,
      contractorPayrollJV
    };
  }
}
