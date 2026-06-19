const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

async function createAlphaAdmin() {
  const uri = process.env.MONGODB_URI || 'mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  
  const org = await db.collection('organizations').findOne({ name: { $regex: /alpha/i } });
  
  if (!org) {
    console.log("Alpha Laval organization not found.");
    process.exit(1);
  }
  
  const email = "admin@alphalaval.com";
  const existing = await db.collection('users').findOne({ email });
  
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  if (existing) {
    await db.collection('users').updateOne(
      { email },
      { $set: { password: hashedPassword, role: 'org_admin', organization: org._id.toString() } }
    );
    console.log("Updated existing alpha admin");
  } else {
    await db.collection('users').insertOne({
      name: "Alpha Laval Admin",
      email: email,
      password: hashedPassword,
      role: "org_admin",
      organization: org._id.toString(),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    console.log("Created new alpha admin");
  }
  
  process.exit(0);
}

createAlphaAdmin();
