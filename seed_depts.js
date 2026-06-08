const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

async function seedDepartments() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to DB");
    
    // Find the first available organization
    const db = mongoose.connection.db;
    const orgs = await db.collection('organizations').find({}).toArray();
    if (orgs.length === 0) {
      console.log("No organization found!");
      process.exit(1);
    }
    const orgId = orgs[0]._id;
    console.log("Using Organization ID:", orgId);

    const defaultDepts = [
      "Engineering",
      "Sales",
      "Human Resources",
      "Marketing",
      "Operations",
      "Finance"
    ];

    const departmentDocs = defaultDepts.map(name => ({
      departmentName: name,
      organizationId: orgId,
      status: "Active",
      createdAt: new Date(),
      updatedAt: new Date()
    }));

    const result = await db.collection('departments').insertMany(departmentDocs);
    console.log(`Inserted ${result.insertedCount} departments.`);
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}

seedDepartments();
