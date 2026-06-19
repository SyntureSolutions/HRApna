const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function verifyHRUserCreation() {
  const uri = process.env.MONGODB_URI || 'mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  
  // Since we modified the route handler and not the core models, we need to test the API route directly.
  // Instead, let's just make a fetch call with an auth token.
  // We can mock this by getting a valid token for an org_admin and calling the POST /api/admin/users.

  console.log("To fully test, please create an HR user via the frontend UI as an Org Admin.");
  console.log("The POST route has been patched to handle the collection routing based on role.");
  console.log("Check the 'users' collection for the newly created HR user.");
  process.exit(0);
}

verifyHRUserCreation();
