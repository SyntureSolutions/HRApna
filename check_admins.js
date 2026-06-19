const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  
  const users = await db.collection('users').find({
    $or: [{email: 'admin@admin.com'}, {email: 'superadmin@workaxis.com'}]
  }).toArray();
  
  users.forEach(u => {
    console.log(`Email: ${u.email}, Role: ${u.role}, Dept: ${u.department}`);
  });
  process.exit(0);
}
run();
