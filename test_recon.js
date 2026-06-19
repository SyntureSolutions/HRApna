const mongoose = require('mongoose');
const { PayrollProcessingEngine } = require('./src/lib/services/payrollEngine');

async function testRecon() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/test?appName=Cluster0";
  try {
    await mongoose.connect(uri);

    const data = await PayrollProcessingEngine.processMonthlyPayroll(6, 2026);
    const chinmay = data.find(d => d.EMP_NAME.includes('Chinmay'));
    console.log(JSON.stringify(chinmay, null, 2));

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

testRecon();
