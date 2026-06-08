const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config({path: ".env.local"});
(async () => {
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  const db = client.db();
  
  const rohanId = new ObjectId("6a2453bab5b4c7ed2c82ccaf");
  const aniketId = new ObjectId("6a245bda198468cc20ee40e4");
  
  await db.collection("employees").updateOne(
    { _id: aniketId },
    { $set: { "jobDetails.supervisorId": rohanId, "jobDetails.reportingManager": rohanId } }
  );
  
  console.log("Successfully assigned Aniket to Rohan");
  process.exit(0);
})();
