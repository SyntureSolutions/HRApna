require('dotenv').config({path: '.env.local'});
const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

async function run() {
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  const db = client.db();
  
  const users = await db.collection('users').find({}).toArray();
  console.log(`Found ${users.length} users`);
  for (const u of users) {
    if (u.password) {
      const match = await bcrypt.compare('Welcome@123', u.password);
      console.log(`User ${u.email} (role: ${u.role}) matches Welcome@123: ${match}`);
    }
  }

  const emps = await db.collection('employees').find({}).toArray();
  console.log(`Found ${emps.length} employees`);
  for (const e of emps) {
    if (e.password) {
      const match = await bcrypt.compare('Welcome@123', e.password);
      console.log(`Employee ${e.personalDetails?.email} (role: ${e.role}) matches Welcome@123: ${match}`);
    }
  }

  await client.close();
  process.exit(0);
}

run().catch(console.error);
