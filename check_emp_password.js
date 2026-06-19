const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";

async function checkLatestEmployee() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to DB");
  
  // Directly access the collection to avoid schema overhead
  const db = mongoose.connection.db;
  const employees = db.collection('employees');
  
  // Get latest employee
  const emp = await employees.find({}).sort({ createdAt: -1 }).limit(1).toArray();
  
  if (emp.length === 0) {
    console.log("No employees found");
    process.exit(0);
  }
  
  const latestEmp = emp[0];
  console.log("Latest Employee:", latestEmp.employeeId, latestEmp.personalDetails?.email);
  console.log("Stored Password (Hash/Plain):", latestEmp.password);
  
  // Test if it's bcrypt hash
  const isHash = latestEmp.password && latestEmp.password.startsWith('$2a$');
  console.log("Is bcrypt hash?", isHash);
  
  process.exit(0);
}

checkLatestEmployee().catch(console.error);
