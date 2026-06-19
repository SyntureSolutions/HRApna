const mongoose = require('mongoose');
const Employee = require('./src/lib/db/models/payroll/Employee').default;

const MONGODB_URI = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";

async function checkPasswords() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to DB");
  
  const employees = await Employee.find({}).select('+password').sort({ createdAt: -1 }).limit(5);
  
  for (const emp of employees) {
    console.log(`Emp: ${emp.personalDetails?.email} | Status: ${emp.status}`);
    console.log(`Password: ${emp.password ? (emp.password.startsWith('$2') ? 'HASHED' : 'PLAIN') : 'NULL'}`);
    console.log(`Plain value if not hashed: ${!emp.password?.startsWith('$2') ? emp.password : 'N/A'}`);
    console.log('---');
  }
  
  process.exit(0);
}

checkPasswords().catch(console.error);
