const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function checkAlphaLaval() {
  const uri = process.env.MONGODB_URI || 'mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  
  // Find Alpha Laval organization
  const org = await db.collection('organizations').findOne({ name: { $regex: /alpha/i } });
  
  if (!org) {
    console.log("Alpha Laval organization not found.");
    process.exit(0);
  }
  
  console.log(`Found Organization: ${org.name} (${org._id})`);
  
  // Find users for this organization
  const users = await db.collection('users').find({
    $or: [
      { organization: org._id },
      { organization: org._id.toString() }
    ]
  }).toArray();
  
  if (users.length === 0) {
    console.log("No users found for this organization. We need to create an org_admin.");
  } else {
    users.forEach(u => {
      console.log(`Email: ${u.email}, Role: ${u.role}, isActive: ${u.isActive}`);
    });
  }
  
  process.exit(0);
}

checkAlphaLaval();
