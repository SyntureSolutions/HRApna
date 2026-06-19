const mongoose = require('mongoose');

async function debugChinmayEarnings() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    const Employee = mongoose.model('Employee', new mongoose.Schema({}, { strict: false }));
    const employees = await Employee.find({}).lean();
    const chinmay = employees.find(e => {
        if (!e.personalDetails) return false;
        return (e.personalDetails.firstName || "").toLowerCase().includes('chinmay') || 
               (e.personalDetails.lastName || "").toLowerCase().includes('chinmay');
    });
    if (!chinmay) {
        console.log("Chinmay not found");
        return;
    }
    console.log("Found:", chinmay.personalDetails.firstName, chinmay.personalDetails.lastName);
    console.log("Chinmay Earnings:");
    console.log(JSON.stringify(chinmay.payslipStructure?.earnings, null, 2));
  } catch (error) {
    console.error(error);
  } finally {
    mongoose.connection.close();
  }
}

debugChinmayEarnings();
