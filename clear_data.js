const mongoose = require("mongoose");
const dotenv = require("dotenv");

// Load env vars
dotenv.config({ path: ".env.local" });

async function clearOldData() {
  try {
    console.log("Connecting to database...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected successfully!");

    // Only clearing HR/Payroll related collections to keep their login intact!
    const collectionsToClear = [
      "employees",
      "attendances",
      "leaves",
      "departments",
      "businessunits",
      "payrolls",
      "loans"
    ];

    for (const collectionName of collectionsToClear) {
      try {
        const collection = mongoose.connection.collection(collectionName);
        const result = await collection.deleteMany({});
        console.log(`Cleared ${result.deletedCount} documents from ${collectionName}`);
      } catch (err) {
        console.log(`Skipped ${collectionName} (might not exist yet)`);
      }
    }

    console.log("Done! The database is now clean for testing.");
    process.exit(0);
  } catch (error) {
    console.error("Error clearing data:", error);
    process.exit(1);
  }
}

clearOldData();
