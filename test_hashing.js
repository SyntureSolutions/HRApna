const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Employee = require('./src/lib/db/models/payroll/Employee').default;

const MONGODB_URI = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";

async function testPassword() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to DB");
  
  const plainPassword = "12345678"; // Just a dummy string for the test
  
  const emp = new Employee({
    employeeId: "TEST_001",
    role: "employee",
    password: plainPassword,
    workingHr: 9,
    payslipStructure: { basicSalary: 1000 },
    personalDetails: { firstName: "Test", lastName: "Test", email: "test@test.com", phone: "123", dateOfJoining: new Date() },
    jobDetails: { department: "IT", designation: "Dev" },
  });
  
  await emp.save();
  console.log("Saved test employee");
  
  const fetched = await Employee.findOne({ employeeId: "TEST_001" }).select('+password');
  console.log("Stored hash:", fetched.password);
  
  const match = await bcrypt.compare(plainPassword, fetched.password);
  console.log("Does the plain password match?", match);
  
  await Employee.deleteOne({ employeeId: "TEST_001" });
  console.log("Cleaned up");
  process.exit(0);
}

testPassword().catch(console.error);
