const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const apexId = new mongoose.Types.ObjectId('6a24f4842d2fc721ba10e059');
  
  const r1 = await db.collection('employees').updateMany({}, { $set: { 'jobDetails.organizationId': apexId } });
  console.log('Updated ' + r1.modifiedCount + ' employees.');
  
  const r2 = await db.collection('users').updateMany({ role: { $ne: 'super_admin' } }, { $set: { organization: apexId.toString() } });
  console.log('Updated ' + r2.modifiedCount + ' users.');
  
  process.exit(0);
}

run();
