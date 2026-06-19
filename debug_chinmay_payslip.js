const mongoose = require('mongoose');

async function debugChinmayPayslip() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    
    const employeeSchema = new mongoose.Schema({}, { strict: false });
    const Employee = mongoose.models.Employee || mongoose.model('Employee', employeeSchema, 'employees');
    
    const payslipSchema = new mongoose.Schema({}, { strict: false });
    const Payslip = mongoose.models.Payslip || mongoose.model('Payslip', payslipSchema, 'payslips');
    
    const emp = await Employee.findOne({ "personalDetails.firstName": /Chinmay/i }).lean();
    
    if (emp) {
      const payslips = await Payslip.find({ employee: emp._id }).lean();
      console.log("Chinmay Payslips:", JSON.stringify(payslips, null, 2));
    }
    
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
}

debugChinmayPayslip();
