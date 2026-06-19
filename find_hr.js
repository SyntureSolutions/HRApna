const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function findHR() {
  const uri = process.env.MONGODB_URI || 'mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  
  const apexId = new mongoose.Types.ObjectId('6a24f4842d2fc721ba10e059');
  
  const hrUsers = await db.collection('users').find({
    role: 'hr'
  }).toArray();
  
  hrUsers.forEach(u => {
    console.log(`Email: ${u.email}, Role: ${u.role}, Org: ${u.organization}, isApex: ${u.organization?.toString() === apexId.toString()}`);
  });
  process.exit(0);
}

findHR();
