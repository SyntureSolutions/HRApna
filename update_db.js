require('dotenv').config({path: '.env.local'});
const { MongoClient, ObjectId } = require('mongodb');
(async () => {
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  const db = client.db();
  
  const result = await db.collection('employees').updateOne(
    { _id: new ObjectId('6a245bda198468cc20ee40e4') },
    { $set: { 'jobDetails.reportingManager': new ObjectId('6a2453bab5b4c7ed2c82ccaf') } }
  );
  
  console.log('Update result:', result);
  process.exit(0);
})();
