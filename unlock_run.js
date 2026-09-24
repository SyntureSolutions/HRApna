const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function unlockRun() {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  const runColl = db.collection('payrollruns');
  
  await runColl.updateOne(
    { runId: 'PRUN-202608-5598' },
    { 
      $set: { 
        status: 'Draft',
        processedEmployees: 0,
        failedEmployeesCount: 0,
        logs: []
      } 
    }
  );
  console.log("Run PRUN-202608-5598 reset to Draft.");
  
  // delete the generated payslips for this run so it can run clean
  const pslColl = db.collection('payslips');
  const dResult = await pslColl.deleteMany({ payrollRunId: 'PRUN-202608-5598' });
  console.log(`Deleted ${dResult.deletedCount} payslips for this run.`);
  
  await mongoose.disconnect();
}

unlockRun().catch(console.error);