require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Employee = require('./src/lib/db/models/payroll/Employee').default;
const User = require('./src/lib/db/models/User').default;

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  
  const email = 'sp2937186@gmail.com';
  
  const emp = await Employee.findOne({ 'personalDetails.email': email }).select('+password');
  console.log("Employee found:", !!emp);
  if (emp) {
    console.log("Employee role:", emp.role);
    console.log("Employee password set:", !!emp.password);
    if (emp.password) {
      console.log("Employee password starts with $2a$ or $2b$? ", emp.password.startsWith('$2'));
      const isMatch = await bcrypt.compare('Welcome@123', emp.password);
      console.log("Password Welcome@123 match?", isMatch);
      const isMatch2 = await bcrypt.compare('password', emp.password);
      console.log("Password 'password' match?", isMatch2);
    }
  }

  const user = await User.findOne({ email });
  console.log("\nUser found:", !!user);
  if (user) {
    console.log("User role:", user.role);
    console.log("User password set:", !!user.password);
    if (user.password) {
      const isMatch = await bcrypt.compare('Welcome@123', user.password);
      console.log("Password Welcome@123 match?", isMatch);
    }
  }

  process.exit(0);
}

run().catch(console.error);
