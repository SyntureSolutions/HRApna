const mongoose = require('mongoose');

async function debugMath() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    
    const Employee = mongoose.models.Employee || mongoose.model('Employee', new mongoose.Schema({}, { strict: false }), 'employees');
    const chinmay = await Employee.findOne({ 'personalDetails.firstName': /Chinmay/ });
    
    // We will require the actual payrollEngine to see exactly what Scenario B gives
    const { PayrollProcessingEngine } = require('./src/lib/services/payrollEngine');
    const data = await PayrollProcessingEngine.processMonthlyPayroll(6, 2026);
    const chinmayData = data.find(d => d.EMP_NAME.includes('Chinmay'));
    console.log("Reconciliation Data:", chinmayData);

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

debugMath();
