const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function checkCounts() {
  const uri = process.env.MONGODB_URI || 'mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  
  const apexId = new mongoose.Types.ObjectId('6a24f4842d2fc721ba10e059');
  
  const empCount = await db.collection('employees').countDocuments();
  const apexEmpCount = await db.collection('employees').countDocuments({'jobDetails.organizationId': apexId});
  
  const userCount = await db.collection('users').countDocuments();
  const apexUserCount = await db.collection('users').countDocuments({organization: apexId.toString()});
  const apexUserCountObj = await db.collection('users').countDocuments({organization: apexId});
  
  const attendances = await db.collection('attendances').countDocuments();
  
  console.log(`Total Employees: ${empCount}`);
  console.log(`Apex Employees: ${apexEmpCount}`);
  console.log(`Total Users: ${userCount}`);
  console.log(`Apex Users (string): ${apexUserCount}`);
  console.log(`Apex Users (ObjectId): ${apexUserCountObj}`);
  console.log(`Total Attendances: ${attendances}`);
  
  process.exit(0);
}

checkCounts();
