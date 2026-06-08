const mongoose = require("mongoose");

async function fixDb() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/hrms");
    const collections = await mongoose.connection.db.collections();
    
    // Drop orgId index on organizations
    const orgs = mongoose.connection.collection("organizations");
    try {
      await orgs.dropIndex("orgId_1");
      console.log("Dropped orgId_1 index from organizations");
    } catch (e) {
      console.log("orgId_1 index not found or already dropped:", e.message);
    }

    console.log("Done fixing DB.");
  } catch (e) {
    console.error("Error:", e);
  } finally {
    process.exit(0);
  }
}

fixDb();
