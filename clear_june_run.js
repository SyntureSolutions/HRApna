const mongoose = require('mongoose');

async function fixJunePayslips() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB.");
    console.log("DB Name:", mongoose.connection.db.databaseName);

    // Delete corrupted Payslips for June 2026
    const res = await mongoose.connection.db.collection('payslips').deleteMany({ month: 6, year: 2026 });
    console.log(`Deleted ${res.deletedCount} corrupted payslips for June 2026.`);

    // Delete corrupted PayrollRun for June 2026
    const runRes = await mongoose.connection.db.collection('payrollruns').deleteMany({ month: 6, year: 2026 });
    console.log(`Deleted ${runRes.deletedCount} corrupted payroll runs for June 2026.`);

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

fixJunePayslips();
