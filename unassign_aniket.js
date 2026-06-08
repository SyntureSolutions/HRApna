const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config({path: '.env.local'});
(async () => {
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  const db = client.db();
  
  await db.collection('employees').updateOne(
    { employeeId: 'EMP0002' },
    { $set: { 'jobDetails.reportingManager': null } }
  );
  
  console.log('Unassigned Aniket from Rohan');
  process.exit(0);
})();
