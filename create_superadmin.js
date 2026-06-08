const fs = require('fs');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function createSuperAdmin() {
  let uri = '';
  try {
    const env = fs.readFileSync('.env.local', 'utf8');
    const match = env.match(/MONGODB_URI=(.*)/);
    if(match) {
      uri = match[1].trim();
    }
  } catch (err) {}

  if (!uri) {
    console.log('No MONGODB_URI found');
    process.exit(1);
  }

  await mongoose.connect(uri);
  const db = mongoose.connection;
  const collection = db.collection('users');
  const email = 'superadmin@workaxis.com';
  const password = await bcrypt.hash('superadmin123', 10);
  await collection.updateOne(
    { email: email }, 
    { $set: { name: 'System Super Admin', email: email, password: password, role: 'super_admin', isSetupComplete: true, createdAt: new Date(), updatedAt: new Date() } }, 
    { upsert: true }
  );
  console.log('Super admin created successfully!');
  process.exit(0);
}

createSuperAdmin().catch(console.error);
