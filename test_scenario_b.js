const mongoose = require('mongoose');

async function testScenarioB() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/hr_payroll?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    const Employee = mongoose.models.Employee || mongoose.model('Employee', new mongoose.Schema({}, { strict: false }), 'employees');
    
    // Find Chinmay
    const chinmay = await Employee.findOne();
    if (!chinmay) {
       console.log("No employees found");
       process.exit(0);
    }
    
    console.log(chinmay.personalDetails);
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

testScenarioB();
