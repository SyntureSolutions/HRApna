const mongoose = require('mongoose');

async function checkLegacyData() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/hr_payroll?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB.");

    // Delete corrupted Payslips for June 2026
    const res = await mongoose.connection.db.collection('legacypayrolls').countDocuments({ month: 6, year: 2026 });
    console.log(`Found ${res} legacy data for June 2026.`);

    // Wait, the API `/api/payroll/legacy-jv` queries for this!
    const res2 = await mongoose.connection.db.collection('legacypayrolls').deleteMany({ month: 6, year: 2026 });
    console.log(`Deleted ${res2.deletedCount} legacy data rows for June 2026.`);

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

checkLegacyData();
