const mongoose = require("mongoose");

async function listIndexes() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const orgs = mongoose.connection.collection("organizations");
    const indexes = await orgs.indexes();
    console.log("Indexes on organizations:");
    console.log(JSON.stringify(indexes, null, 2));

    const users = mongoose.connection.collection("users");
    const userIndexes = await users.indexes();
    console.log("\nIndexes on users:");
    console.log(JSON.stringify(userIndexes, null, 2));

  } catch (e) {
    console.error("Error:", e);
  } finally {
    process.exit(0);
  }
}

listIndexes();
