const mongoose = require('mongoose');

async function debugAllEmps() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    
    const employees = await mongoose.connection.db.collection('employees').find({}, { projection: { 'personalDetails.firstName': 1, 'personalDetails.lastName': 1 } }).toArray();
    console.log(JSON.stringify(employees, null, 2));

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

debugAllEmps();
