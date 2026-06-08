const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/hrms_db');
  const Employee = require('./src/lib/db/models/payroll/Employee');
  const emps = await Employee.find({ 'payslipStructure.basicSalary': 19999 }).lean();
  console.log(JSON.stringify(emps.map(e => e.payslipStructure), null, 2));
  process.exit(0);
}
run().catch(console.error);
