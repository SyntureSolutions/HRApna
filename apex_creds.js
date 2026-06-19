const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

async function run() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0';
    await mongoose.connect(uri);
    const db = mongoose.connection.db;
    const apexId = new mongoose.Types.ObjectId('6a24f4842d2fc721ba10e059');
    
    let user = await db.collection('users').findOne({ email: 'admin@apex.com' });
    const hash = await bcrypt.hash('apex123', 10);

    if (!user) {
      const res = await db.collection('users').insertOne({
        name: 'Apex Admin', 
        email: 'admin@apex.com', 
        password: hash, 
        role: 'org_admin', 
        organization: apexId, 
        isActive: true
      });
      console.log('CREDENTIALS: Email: admin@apex.com | Password: apex123');
    } else {
      await db.collection('users').updateOne(
        { _id: user._id }, 
        { $set: { password: hash, role: 'org_admin', organization: apexId } }
      );
      console.log('CREDENTIALS: Email: admin@apex.com | Password: apex123');
    }
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}

run();
