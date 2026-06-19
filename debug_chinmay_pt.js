const mongoose = require('mongoose');

async function debugChinmayPT() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    
    // Get Employee schema
    const employeeSchema = new mongoose.Schema({}, { strict: false });
    const Employee = mongoose.models.Employee || mongoose.model('Employee', employeeSchema, 'employees');
    
    const emp = await Employee.findOne({ "personalDetails.firstName": /Chinmay/i }).lean();
    
    console.log("Employee State:", emp?.jobDetails?.workState);
    console.log("Payslip Structure Deductions:", JSON.stringify(emp?.payslipStructure?.deductions, null, 2));
    
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
}

debugChinmayPT();
