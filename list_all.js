const mongoose = require("mongoose");

async function checkAllUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const users = await mongoose.connection.collection("users").find({}).toArray();
    console.log("ALL USERS:", users.map(u => ({ email: u.email, role: u.role, name: u.name, employeeId: u.employeeId })));

    const orgs = await mongoose.connection.collection("organizations").find({}).toArray();
    console.log("ALL ORGS:", orgs.map(o => ({ email: o.email, name: o.companyName })));
  } catch (e) {
    console.error("Error:", e);
  } finally {
    process.exit(0);
  }
}

checkAllUsers();
