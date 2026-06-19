const mongoose = require('mongoose');

async function fixJunePayslips() {
  const uri = "mongodb://127.0.0.1:27017/hr_payroll";
  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB.");

    // Delete corrupted Payslips for June 2026
    const res = await mongoose.connection.db.collection('payslips').deleteMany({ month: 6, year: 2026 });
    console.log(`Deleted ${res.deletedCount} corrupted payslips for June 2026.`);

    // Delete corrupted PayrollRun for June 2026
    const runRes = await mongoose.connection.db.collection('payrollruns').deleteMany({ month: 6, year: 2026 });
    console.log(`Deleted ${runRes.deletedCount} corrupted payroll runs for June 2026.`);

    // Delete legacy
    const legRes = await mongoose.connection.db.collection('legacypayrolls').deleteMany({ month: 6, year: 2026 });
    console.log(`Deleted ${legRes.deletedCount} legacy runs for June 2026.`);

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

fixJunePayslips();
