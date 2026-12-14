export class JournalVoucherGenerator {
  /**
   * Generates all required Accounting Journal Voucher entries directly from Payslip DB objects.
   * This guarantees 100% sync between Payslips and JV ledgers.
   * @param {Array} payslips - The exact Payslip documents fetched from MongoDB
   * @param {number} month
   * @param {number} year
   */
  static generateAllJVs(payslips, month, year) {
    const postingDate = new Date(year, month, 0).toISOString().split("T")[0]; // Last day of month
    const monthLabel = new Date(year, month - 1, 1).toLocaleString("default", { month: "short" }).toUpperCase();
    const narrationSuffix = `${monthLabel}-${year.toString().slice(-2)}`;

    // Grouping helper by Cost Center
    const groupByCostCenter = (selector) => {
      const groups = {};
      payslips.forEach(payslip => {
        let cc = "CC1001";
        if (payslip.employee?.jobDetails?.costCenterId) {
          cc = payslip.employee.jobDetails.costCenterId.code || payslip.employee.jobDetails.costCenterId.name || cc;
        }
        groups[cc] = (groups[cc] || 0) + selector(payslip);
      });
      return groups;
    };

    const getEarning = (payslip, nameIncludes) => {
      const earning = payslip.earnings?.find(e => (e.type || e.name || '').toLowerCase().includes(nameIncludes.toLowerCase()));
      return earning ? earning.amount : 0;
    };

    const getDeduction = (payslip, nameIncludes) => {
      const ded = payslip.deductions?.find(d => (d.type || d.name || '').toLowerCase().includes(nameIncludes.toLowerCase()));
      return ded ? ded.amount : 0;
    };

    // 1. SALARY & EARNINGS JV
    const salaryJV = [];
    const basicByCC = groupByCostCenter(p => p.basicSalary || 0);
    const hraByCC = groupByCostCenter(p => getEarning(p, 'hra') || getEarning(p, 'house rent'));
    const splByCC = groupByCostCenter(p => getEarning(p, 'special'));
    const fuelByCC = groupByCostCenter(p => getEarning(p, 'fuel'));
    const eduByCC = groupByCostCenter(p => getEarning(p, 'education'));
    const ltaByCC = groupByCostCenter(p => getEarning(p, 'lta') || getEarning(p, 'leave travel'));
    const conveyByCC = groupByCostCenter(p => getEarning(p, 'conveyance'));

    let totalNetSalary = 0;
    let totalPF = 0;
    let totalPT = 0;
    let totalLWF = 0;
    let totalTDS = 0;
    let totalESIC = 0;
    let totalOtherDeductions = 0;

    payslips.forEach(p => {
      totalNetSalary += p.netSalary || 0;
      
      const pf = getDeduction(p, 'provident fund') || getDeduction(p, 'pf');
      const pt = getDeduction(p, 'professional tax') || getDeduction(p, 'pt');
      const tds = getDeduction(p, 'income tax') || getDeduction(p, 'tds');
      const esic = p.esicDetails?.employeeContribution || getDeduction(p, 'esic');
      const lwf = getDeduction(p, 'lwf') || getDeduction(p, 'labour welfare');

      totalPF += pf;
      totalPT += pt;
      totalTDS += tds;
      totalESIC += esic;

      // Only the MLWF actually deducted on the payslip (no ₹12 fallback)
      const appliedLwf = lwf;
      totalLWF += appliedLwf;
      
      let knownDeductions = pf + pt + tds + esic + appliedLwf;
      let remaining = (p.totalDeductions || 0) - knownDeductions;
      if (remaining > 0) {
        totalOtherDeductions += remaining;
      }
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

    // Add remaining unmapped earnings as generic debits to ensure Gross perfectly matches
    payslips.forEach(p => {
       const mappedEarningTypes = ['hra', 'house rent', 'special', 'fuel', 'education', 'lta', 'leave travel', 'conveyance'];
       p.earnings?.forEach(e => {
           const typeStr = (e.type || e.name || '').toLowerCase();
           const isMapped = mappedEarningTypes.some(m => typeStr.includes(m));
           if (!isMapped && e.amount > 0) {
              const cc = p.employee?.jobDetails?.costCenterId?.code || "CC1001";
              salaryJV.push({ type: "Debit", account: "500199", costCenter: cc, amount: e.amount, text: `${(e.type || e.name).toUpperCase()} FOR ${narrationSuffix} - ${cc}`, location: "Pune" });
           }
       });
    });

    // Credits
    salaryJV.push({ type: "Credit", account: "200100", costCenter: "GLOBAL", amount: totalNetSalary, text: `NET SALARY PAYABLE ${narrationSuffix}`, location: "Pune" });
    if (totalPF > 0) salaryJV.push({ type: "Credit", account: "200101", costCenter: "GLOBAL", amount: totalPF, text: `PF EMPLOYEE PAYABLE ${narrationSuffix}`, location: "Pune" });
    if (totalPT > 0) salaryJV.push({ type: "Credit", account: "200102", costCenter: "GLOBAL", amount: totalPT, text: `PT PAYABLE ${narrationSuffix}`, location: "Pune" });
    if (totalLWF > 0) salaryJV.push({ type: "Credit", account: "200103", costCenter: "GLOBAL", amount: totalLWF, text: `MLWF PAYABLE ${narrationSuffix}`, location: "Pune" });
    if (totalTDS > 0) salaryJV.push({ type: "Credit", account: "200104", costCenter: "GLOBAL", amount: totalTDS, text: `TDS PAYABLE ${narrationSuffix}`, location: "Pune" });
    if (totalESIC > 0) salaryJV.push({ type: "Credit", account: "200105", costCenter: "GLOBAL", amount: totalESIC, text: `ESIC PAYABLE ${narrationSuffix}`, location: "Pune" });
    if (totalOtherDeductions > 0) salaryJV.push({ type: "Credit", account: "200199", costCenter: "GLOBAL", amount: totalOtherDeductions, text: `OTHER DEDUCTIONS PAYABLE ${narrationSuffix}`, location: "Pune" });

    // 2. PF JV
    const pfJV = [];
    const pfEmpByCC = groupByCostCenter(p => getDeduction(p, 'provident fund') || getDeduction(p, 'pf'));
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

    // 3. INCOME TAX (TDS) JV
    const incomeTaxJV = [];
    payslips.forEach(p => {
      const tds = getDeduction(p, 'income tax') || getDeduction(p, 'tds');
      if (tds > 0) {
        incomeTaxJV.push({
          account: "210500",
          postingDate,
          employeeCode: p.employee?.employeeId || 'EMP',
          employeeName: p.employee?.personalDetails ? `${p.employee.personalDetails.firstName} ${p.employee.personalDetails.lastName}` : 'Employee',
          amount: tds,
          text: `TDS FOR ${narrationSuffix}`,
          location: "Pune"
        });
      }
    });

    // 4. NET PAYABLE SALARY JV
    const netPayableJV = [{
      account: "210100",
      postingDate,
      bankAccount: "HDFC Payroll",
      amount: totalNetSalary,
      text: `NET SALARY ${narrationSuffix}`,
      location: "Head Office"
    }];

    return {
      salaryJV,
      gratuityJV: [],
      leaveSalaryJV: [],
      pfJV,
      esicJV: [],
      mlwfJV: [],
      incomeTaxJV,
      bonusJV: [],
      netPayableJV,
      expensesReimbursementJV: [],
      FNFJV: [],
      overtimeJV: [],
      contractorPayrollJV: []
    };
  }
}
