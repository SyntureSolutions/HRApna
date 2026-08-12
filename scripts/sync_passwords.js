require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
    const db = mongoose.connection.db;
    const users = await db.collection('users').find({ password: { $exists: true, $ne: null } }).toArray();
    let count = 0;
    for (const u of users) {
        const res = await db.collection('employees').updateOne(
            { 'personalDetails.email': u.email },
            { $set: { password: u.password } }
        );
        if (res.modifiedCount > 0) count++;
    }
    console.log('Synced passwords for', count, 'employees.');
    mongoose.disconnect();
}).catch(console.error);
