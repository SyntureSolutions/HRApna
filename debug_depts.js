const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

async function checkDepts() {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  const depts = await db.collection('departments').find({}).toArray();
  console.log("Departments in DB:", depts.length);
  depts.forEach(d => console.log(d.departmentName, "OrgID:", d.organizationId));
  process.exit(0);
}
checkDepts();
