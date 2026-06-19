const mongoose = require('mongoose');

async function debugEmp() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    
    const Employee = require('./src/lib/db/models/payroll/Employee').default;
    const emp = await Employee.findOne({ 'personalDetails.firstName': 'Chinmay' }).lean();
    if (!emp) {
      console.log('Employee not found');
      return;
    }
    
    console.log(`workState: ${emp.jobDetails?.workState}`);
    console.log(`workLocation: ${emp.jobDetails?.workLocation}`);
    console.log(`lwfApplicable: ${emp.payrollPreferences?.lwfApplicable}`);
    console.log(`ptLocationName: ${emp.jobDetails?.ptLocationName}`);
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

debugEmp();
