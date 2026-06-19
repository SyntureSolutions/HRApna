const mongoose = require('mongoose');

async function debugMath() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    
    // We need to load the Employee model using mongoose
    const employeeSchema = new mongoose.Schema({
      personalDetails: { firstName: String, lastName: String },
      payslipStructure: Object,
      jobDetails: Object,
      pfApplicable: String,
      esicApplicable: String,
      isTDSApplicable: Boolean,
      gratuityApplicable: String
    });

    // Mock the method
    employeeSchema.methods.calculateSalaryComponents = function (statutoryConfig = null, params = {}) {
      const { workingDaysInMonth = 26, presentDays = null, lopDays = 0, month = null } = params;

      const structure = this.payslipStructure;
      const standardBasic = structure.basicSalary || 0;
      let basicSalary = standardBasic;
      let lopAmount = 0;

      if (lopDays > 0 && workingDaysInMonth > 0 && standardBasic > 0) {
        lopAmount = (standardBasic / workingDaysInMonth) * lopDays;
        basicSalary = Math.max(0, standardBasic - lopAmount);
      }

      const earnings = structure.earnings || [];
      const calculatedEarnings = earnings
        .filter(e => e.enabled)
        .map(earning => {
          let amount = 0;
          if (earning.calculationType === 'percentage') {
            amount = (basicSalary * (earning.percentage || 0)) / 100;
          } else {
            amount = earning.fixedAmount || 0;
          }
          return { amount: Math.round(amount) };
        });

      const grossSalary = basicSalary + calculatedEarnings.reduce((sum, e) => sum + e.amount, 0);

      // deductions
      const deductions = structure.deductions || [];
      let calculatedDeductions = deductions
        .filter(d => d.enabled)
        .map(deduction => {
          let amount = 0;
          if (deduction.calculationType === 'percentage') {
            amount = (basicSalary * (deduction.percentage || 0)) / 100;
          } else {
            amount = deduction.fixedAmount || 0;
          }
          return { name: deduction.name, amount: Math.round(amount) };
        });

      if (this.pfApplicable === 'yes') {
        const pfWage = Math.min(basicSalary, 15000);
        calculatedDeductions.push({
          name: 'Provident Fund (PF)',
          amount: Math.round(pfWage * 0.12)
        });
      }

      // skip PT and others for basic mock

      const totalEarnings = grossSalary;
      const totalDeductions = calculatedDeductions.reduce((sum, d) => sum + d.amount, 0);
      return {
        basicSalary,
        totalEarnings,
        totalDeductions,
        grossSalary,
        calculatedDeductions
      };
    };

    const Employee = mongoose.models.Employee || mongoose.model('Employee', employeeSchema, 'employees');
    const chinmay = await Employee.findOne({ 'personalDetails.firstName': /Chinmay/ });
    
    const payrollData = chinmay.calculateSalaryComponents(null, {
        workingDaysInMonth: 30,
        lopDays: 1,
        month: 6
    });
    
    console.log("Calculated Data:", payrollData);
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

debugMath();
