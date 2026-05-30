require('dotenv').config({path: './.env.local'});
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const db = mongoose.connection.db;
  const emps = await db.collection('employees').find({ 'personalDetails.email': 'rohit@gmail.com' }).toArray();
  console.log('Found Employees:', JSON.stringify(emps, null, 2));
  process.exit(0);
});
