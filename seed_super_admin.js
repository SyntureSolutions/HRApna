const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

async function createSuperAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const users = mongoose.connection.collection("users");

    const email = "superadmin@workaxis.com";
    const existing = await users.findOne({ email });

    if (existing) {
      console.log("Super admin already exists:", existing);
      // Just update the password to admin123
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await users.updateOne({ email }, { $set: { password: hashedPassword, role: "super_admin" } });
      console.log("Updated existing super admin password to admin123 and role to super_admin.");
    } else {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await users.insertOne({
        name: "Super Admin",
        email: email,
        password: hashedPassword,
        role: "super_admin",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log("Created new super admin:", email);
    }
  } catch (e) {
    console.error("Error:", e);
  } finally {
    process.exit(0);
  }
}

createSuperAdmin();
