const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

async function syncPasswords() {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  
  // Find all users who are employees
  const users = await db.collection('users').find({ role: 'employee', employeeId: { $exists: true } }).toArray();
  let updated = 0;
  
  for (const user of users) {
    if (user.password && user.employeeId) {
      await db.collection('employees').updateOne(
        { employeeId: user.employeeId },
        { $set: { password: user.password } }
      );
      updated++;
    }
  }
  
  console.log(`Synced passwords for ${updated} employees.`);
  process.exit(0);
}
syncPasswords();
