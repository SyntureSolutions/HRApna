import JournalVoucher from "@/lib/db/models/finance/JournalVoucher";
import JournalVoucherEntry from "@/lib/db/models/finance/JournalVoucherEntry";
import Employee from "@/lib/db/models/payroll/Employee";
import mongoose from "mongoose";

export class AccountingIntegrationService {
  /**
   * Generates a Journal Voucher for a finalized payroll run.
   * Debits Salary Expense and Credits appropriate payable accounts.
   */
  static async generatePayrollJV(payrollCycleId, month, year, generatedBy) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Check if JV already exists for this cycle to prevent duplicates
      const existingJV = await JournalVoucher.findOne({ payrollCycleId }).session(session);
      if (existingJV) {
        throw new Error("Journal Voucher already generated for this payroll cycle.");
      }

      // Generate a unique JV Number
      const jvNumber = `JV-PR-${year}-${month.toString().padStart(2, "0")}-${Date.now()}`;

      const jv = new JournalVoucher({
        jvNumber,
        payrollCycleId,
        month,
        year,
        generatedBy,
        status: "Draft",
      });

      await jv.save({ session });

      // In a real scenario, we would aggregate the actual PayrollRun results.
      // For demonstration, we aggregate from Employee payslip structures.
      const employees = await Employee.find({ status: "Active" }).select("payslipStructure").session(session);

      let totalSalaryExpense = 0;
      let totalBankPayable = 0;
      let totalPFPayable = 0;
      let totalPTPayable = 0;

      employees.forEach((emp) => {
        if (!emp.payslipStructure) return;
        
        const gross = emp.payslipStructure.grossSalary || 0;
        const net = emp.payslipStructure.netSalary || 0;
        
        totalSalaryExpense += gross;
        totalBankPayable += net;

        emp.payslipStructure.deductions?.forEach(dec => {
            if (dec.name.includes('PF')) totalPFPayable += dec.calculatedAmount;
            if (dec.name.includes('PT')) totalPTPayable += dec.calculatedAmount;
        });
      });

      // Balancing logic: Gross = Net + PF + PT + TDS + etc
      // We will create the entries
      const entries = [
        {
          jvId: jv._id,
          accountName: "Salary Expense",
          debitAmount: totalSalaryExpense,
          creditAmount: 0,
        },
        {
          jvId: jv._id,
          accountName: "Bank / Salary Payable",
          debitAmount: 0,
          creditAmount: totalBankPayable,
        },
      ];

      if (totalPFPayable > 0) entries.push({ jvId: jv._id, accountName: "PF Payable", debitAmount: 0, creditAmount: totalPFPayable });
      if (totalPTPayable > 0) entries.push({ jvId: jv._id, accountName: "PT Payable", debitAmount: 0, creditAmount: totalPTPayable });

      // We might have a balancing difference if we didn't track all deductions perfectly in the stub.
      const totalCredit = entries.reduce((acc, curr) => acc + curr.creditAmount, 0);
      const diff = totalSalaryExpense - totalCredit;
      
      if (diff > 0) {
        entries.push({ jvId: jv._id, accountName: "Other Payables", debitAmount: 0, creditAmount: diff });
      }

      await JournalVoucherEntry.insertMany(entries, { session });

      await session.commitTransaction();
      session.endSession();

      return jv;
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  }
}
