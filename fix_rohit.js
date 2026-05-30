require('dotenv').config({path: './.env.local'});
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const db = mongoose.connection.db;
  
  // Find Rohit by old email or new email
  let emp = await db.collection('employees').findOne({ 
    $or: [
      { 'personalDetails.email': 'rohit@example.com' },
      { 'personalDetails.email': 'rohit@gmail.com' },
      { employeeId: 'EMP001' }
    ]
  });

  if (emp) {
    const hashedPassword = await bcrypt.hash('password123', 10);
    await db.collection('employees').updateOne(
      { _id: emp._id },
      { 
        $set: { 
          'personalDetails.email': 'rohit@gmail.com',
          password: hashedPassword
        }
      }
    );
    console.log('Successfully updated EMP001 (Rohit) to rohit@gmail.com and password123');
  } else {
    console.log('EMP001 not found');
  }
  process.exit(0);
});
