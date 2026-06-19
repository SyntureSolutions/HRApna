const mongoose = require('mongoose');

async function debugChinmay() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    
    // Check payslips for June
    const payslips = await mongoose.connection.db.collection('payslips').find({ month: 6, year: 2026 }).toArray();
    console.log("Payslips for June 2026:");
    console.log(JSON.stringify(payslips, null, 2));

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

debugChinmay();
