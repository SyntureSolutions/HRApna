const mongoose = require('mongoose');
require('dotenv').config({path:'.env.local'});
async function fix() {
  await mongoose.connect(process.env.MONGODB_URI);
  const Payslip = mongoose.model('Payslip', new mongoose.Schema({},{strict:false}));
  const res = await Payslip.updateMany(
    { month: 5 },
    { $set: { status: 'Approved', isPFApplicable: true } }
  );
  console.log('Fixed May payslips:', res.modifiedCount);
  process.exit(0);
}
fix();
