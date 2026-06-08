// GL Mapping configuration based on client requirements

export const JV_GL_MAPPING = {
  // Expense GLs (Debits)
  SALARY_EXPENSE: "60000",
  GRATUITY_EXPENSE: "500120",
  LEAVE_SALARY_EXPENSE: "500210",
  BONUS_EXPENSE: "500450",
  EXPENSE_REIMBURSEMENT: "500800",
  FNF_EXPENSE: "500900",

  // Payable / Provision GLs (Credits)
  SALARY_PAYABLE: "210100",
  GRATUITY_PROVISION: "210450",
  LEAVE_SALARY_PROVISION: "210470",
  PF_PAYABLE: "210300",
  ESIC_PAYABLE: "210350",
  MLWF_PAYABLE: "210600",
  TDS_PAYABLE: "210500",
};

// Helper function to extract and format specific JVs from raw data
export const calculateJVEntries = (rawDataArray, month, year, postingDateStr) => {
  const entries = {
    salary: [],
    gratuity: [],
    leaveSalary: [],
    pf: [],
    esic: [],
    mlwf: [],
    tds: [],
    bonus: [],
    netPayable: []
  };

  rawDataArray.forEach((row) => {
    const costCenter = row.COSTCENTER_NAME || row.CC || "OTHERS";
    const empCode = row.EMP_CODE || row.EMPLOYEE_ID || "UNKNOWN";
    const location = row.LOCATION_NAME || "OTHERS";
    const empName = row.EMP_NAME || "UNKNOWN";
    
    // Example parsing logic based on provided field names:

    // 1. SALARY JV
    // Assuming "BASIC_AMT", "HRA_AMT", etc are in raw data, we sum them for the Salary amount. 
    // Or just use "GROSS_INCOME_AMT" as the expense amount.
    if (row.GROSS_INCOME_AMT) {
      entries.salary.push({
        Account: JV_GL_MAPPING.SALARY_EXPENSE,
        "Posting Date": postingDateStr,
        "Cost Center": costCenter,
        Amount: parseFloat(row.GROSS_INCOME_AMT) || 0,
        "Line Text": `SALARY FOR ${month}-${year} - ${costCenter}`,
        Location: location
      });
    }

    // 2. GRATUITY JV (If present)
    // Client might have a specific field for gratuity provision, e.g., "GRATUITY_AMT"
    if (row.GRATUITY_EXEMPT_AMT) { // Just an example if provision is tracked similarly
      entries.gratuity.push({
        CC: costCenter,
        "Gratuity Amount": parseFloat(row.GRATUITY_EXEMPT_AMT) || 0,
        GL1: JV_GL_MAPPING.GRATUITY_EXPENSE,
        GL2: JV_GL_MAPPING.GRATUITY_PROVISION,
        GL3: "—",
        Text: `Gratuity FOR ${month}-${year} CC-${costCenter}`,
        Location: location
      });
    }

    // 3. PF JV
    if (row.PF_NO) {
      // "ANNUAL_PF_AMT" or similar might be in the sheet. For MVP, we extract a dummy or calculate if exact monthly fields exist.
      // Usually there is an Employee PF and Employer PF. The client PRD doesn't explicitly name Employer PF in the 144 columns (only ANNUAL_PF_AMT). We will assume a placeholder mapping for the export.
      entries.pf.push({
        Account: JV_GL_MAPPING.PF_PAYABLE,
        "Posting Date": postingDateStr,
        "Cost Center": costCenter,
        "Employee PF": parseFloat(row.ANNUAL_PF_AMT) / 12 || 0, // Mocked to monthly if only annual exists
        "Employer PF": parseFloat(row.ANNUAL_PF_AMT) / 12 || 0,
        "Total PF": (parseFloat(row.ANNUAL_PF_AMT) / 12) * 2 || 0,
        "Line Text": `PF FOR ${month}-${year}`,
        Location: location
      });
    }

    // 4. Income Tax JV
    if (row.TAX_DEDUCTION_AMT) {
      entries.tds.push({
        Account: JV_GL_MAPPING.TDS_PAYABLE,
        "Posting Date": postingDateStr,
        "Employee Code": empCode,
        "Employee Name": empName,
        Amount: parseFloat(row.TAX_DEDUCTION_AMT) || 0,
        "Line Text": `TDS FOR ${month}-${year}`,
        Location: location
      });
    }

    // 5. Net Payable Salary
    if (row.NET_PAY_AMT) {
      entries.netPayable.push({
        Account: JV_GL_MAPPING.SALARY_PAYABLE,
        "Posting Date": postingDateStr,
        "Bank Account": row.BANK_NAME || "HDFC Payroll",
        Amount: parseFloat(row.NET_PAY_AMT) || 0,
        "Line Text": `NET SALARY ${month}-${year}`,
        Location: location
      });
    }
  });

  return entries;
};
