const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/hr_payroll');
  const EmployeeSchema = new mongoose.Schema({}, { strict: false });
  const Employee = mongoose.models.Employee || mongoose.model('Employee', EmployeeSchema, 'employees');
  const emp = await Employee.findOne({ 'personalDetails.firstName': { $regex: /chinmay/i } });
  if (emp) {
    console.log('Found Employee:', emp.personalDetails.firstName, emp.personalDetails.lastName);
    console.log('Payslip Structure:', JSON.stringify(emp.payslipStructure, null, 2));
  } else {
    console.log('Employee not found');
  }
  process.exit(0);
}
run();
