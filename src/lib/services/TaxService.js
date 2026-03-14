import TaxRegimeSelection from "@/lib/db/models/payroll/TaxRegimeSelection";

export class TaxValidationEngine {
  /**
   * Validates if a particular deduction is allowed based on the employee's selected tax regime.
   * Under the New Regime, most Section 80 deductions (80C, 80D), HRA, and LTA are disallowed.
   * @param {string} employeeId - The ID of the employee
   * @param {string} financialYear - The current financial year e.g. "2023-2024"
   * @param {string} deductionType - The type of deduction being claimed (e.g. "80C", "80D", "HRA")
   * @returns {Promise<{ allowed: boolean, reason?: string }>}
   */
  static async validateExemption(employeeId, financialYear, deductionType) {
    const selection = await TaxRegimeSelection.findOne({
      employeeId,
      financialYear,
    });

    const regime = selection ? selection.regimeType : "Old"; // Default to Old if not selected

    if (regime === "New") {
      const disallowedUnderNewRegime = ["80C", "80D", "HRA", "LTA", "Chapter VI-A"];
      if (disallowedUnderNewRegime.includes(deductionType)) {
        return {
          allowed: false,
          reason: `Deduction ${deductionType} is not allowed under the New Tax Regime.`,
        };
      }
    }

    return { allowed: true };
  }

  static calculateTax(grossSalary, regimeType) {
    // Simplified stub for tax calculation demonstrating dynamic switching
    // In production, this would use exact slab rates
    let tax = 0;
    if (regimeType === "Old") {
      // Allow standard deduction & calculate
      const taxable = Math.max(0, grossSalary - 50000); 
      tax = taxable * 0.2; // Stub calculation
    } else {
      // New Regime: altered slabs, less exemptions, 50k standard deduction available in latest laws
      const taxable = Math.max(0, grossSalary - 50000);
      tax = taxable * 0.15; // Stub calculation
    }
    return Math.round(tax);
  }
}
