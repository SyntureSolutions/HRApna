require('dotenv').config();
const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

async function run() {
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  const db = client.db();
  
  const email = 'sp2937186@gmail.com';
  
  const emp = await db.collection('employees').findOne({ 'personalDetails.email': email });
  console.log("Employee found:", !!emp);
  if (emp) {
    console.log("Employee role:", emp.role);
    console.log("Employee password set:", !!emp.password);
    if (emp.password) {
      console.log("Employee password starts with $2a$ or $2b$? ", emp.password.startsWith('$2'));
      console.log("Employee password exact: ", emp.password);
      const isMatch = await bcrypt.compare('Welcome@123', emp.password);
      console.log("Password Welcome@123 match?", isMatch);
    }
  }

  const user = await db.collection('users').findOne({ email });
  console.log("\nUser found:", !!user);
  if (user) {
    console.log("User role:", user.role);
    console.log("User password set:", !!user.password);
    if (user.password) {
      const isMatch = await bcrypt.compare('Welcome@123', user.password);
      console.log("Password Welcome@123 match?", isMatch);
    }
  }

  await client.close();
  process.exit(0);
}

run().catch(console.error);
