const mongoose = require('mongoose');

async function debugChinmay() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    
    // Check employees collection
    const employees = await mongoose.connection.db.collection('employees').find({ 'personalDetails.firstName': 'Chinmay ' }).toArray();
    console.log(JSON.stringify(employees, null, 2));

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

debugChinmay();
