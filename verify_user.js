const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function verifyUser() {
  const uri = process.env.MONGODB_URI || 'mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  
  const user = await db.collection('users').findOne({ email: 'testauto@example.com' });
  
  if (user) {
    console.log("SUCCESS: User was auto-created!");
    console.log(`Email: ${user.email}, Role: ${user.role}, OrgId: ${user.organization}`);
  } else {
    console.log("FAIL: User was not created.");
  }
  
  process.exit(0);
}

verifyUser();
