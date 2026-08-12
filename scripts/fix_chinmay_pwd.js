require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
    const db = mongoose.connection.db;
    
    const email = 'chinmaybelpatre@gmail.com';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('12345678', salt);

    await db.collection('employees').updateOne(
        { 'personalDetails.email': email },
        { $set: { password: hashedPassword } }
    );
    await db.collection('users').updateOne(
        { email },
        { $set: { password: hashedPassword } }
    );

    console.log("Successfully force-hashed 12345678 directly into MongoDB!");
    mongoose.disconnect();
}).catch(console.error);
