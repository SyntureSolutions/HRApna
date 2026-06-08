require('dotenv').config({path: '.env.local'});
const { MongoClient } = require('mongodb');
(async () => {
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  const db = client.db();
  const rohan = await db.collection('users').findOne({email: 'rohan+supervisior@gmail.com'});
  const saket = await db.collection('employees').findOne({'personalDetails.firstName': 'Saket'});
  
  if (rohan && saket) {
    console.log('Rohan ID:', rohan._id);
    await db.collection('employees').updateOne(
      {_id: saket._id}, 
      {$set: {
        'jobDetails.supervisorId': rohan._id, 
        'jobDetails.reportingManager': rohan._id, 
        'status': 'Active'
      }}
    );
    console.log('Assigned Saket to Rohan and set status to Active');
  } else {
    console.log('Could not find Rohan or Saket');
  }
  process.exit(0);
})();
