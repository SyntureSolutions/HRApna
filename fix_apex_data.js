const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function fixData() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hrms_db';
    console.log("Connecting to:", uri);
    await mongoose.connect(uri);
    const db = mongoose.connection.db;

    console.log("1. Finding 'Apex Manufacturing' organization...");
    let apexOrg = await db.collection('organizations').findOne({ name: { $regex: /Apex/i } });
    
    if (!apexOrg) {
      console.log("Apex not found, creating a default one...");
      const newOrg = {
        name: "Apex Manufacturing Ltd",
        email: "contact@apex.com",
        phone: "9876543210",
        address: "123 Industrial Area",
        city: "Mumbai",
        state: "MH",
        zipCode: "400001",
        country: "India",
        status: "Active",
        createdAt: new Date(),
        updatedAt: new Date()
      };
      const result = await db.collection('organizations').insertOne(newOrg);
      apexOrg = { _id: result.insertedId, ...newOrg };
      console.log("Created Apex:", apexOrg._id);
    } else {
      console.log("Found Apex with ID:", apexOrg._id);
    }

    const orgIdStr = apexOrg._id.toString();

    console.log("2. Updating all Employees to belong to Apex...");
    const employeesResult = await db.collection('employees').updateMany(
      { $or: [ { "jobDetails.organizationId": { $exists: false } }, { "jobDetails.organizationId": null }, { "jobDetails.organizationId": "" } ] },
      { $set: { "jobDetails.organizationId": apexOrg._id } }
    );
    console.log(`Updated ${employeesResult.modifiedCount} employees.`);

    console.log("3. Updating all Leave Applications to belong to Apex...");
    const leavesResult = await db.collection('leaveapplications').updateMany(
      { $or: [ { organizationId: { $exists: false } }, { organizationId: null } ] },
      { $set: { organizationId: apexOrg._id } }
    );
    console.log(`Updated ${leavesResult.modifiedCount} leave applications.`);

    console.log("4. Updating all Attendances to belong to Apex...");
    const attResult = await db.collection('attendances').updateMany(
      { $or: [ { organizationId: { $exists: false } }, { organizationId: null } ] },
      { $set: { organizationId: apexOrg._id } }
    );
    console.log(`Updated ${attResult.modifiedCount} attendances.`);

    console.log("5. Updating Users (Admins) to Org Admin...");
    // If the user's primary email was used to create data, ensure they are super_admin or org_admin
    // The user mentioned Chinmay as an employee, and Admin as the super user.
    // We will ensure all 'admin' users get correctly mapped to 'super_admin' or 'org_admin' based on the new schema.
    const userResult = await db.collection('users').updateMany(
      { role: 'admin' },
      { $set: { role: 'super_admin' } }
    );
    console.log(`Updated ${userResult.modifiedCount} old 'admin' users to 'super_admin'.`);

    console.log("Data migration to Apex Manufacturing complete!");

  } catch (err) {
    console.error("Error migrating data:", err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

fixData();
