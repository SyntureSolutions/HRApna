const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

async function setHRPassword() {
  const uri = process.env.MONGODB_URI || 'mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await db.collection('users').updateMany(
    { email: { $in: ['chinmaybelpatre+hr@gmail.com', 'chinmaybelpatre+hr2@gmail.com'] } },
    { $set: { password: hashedPassword } }
  );
  
  console.log("Passwords updated successfully to admin123");
  process.exit(0);
}

setHRPassword();
