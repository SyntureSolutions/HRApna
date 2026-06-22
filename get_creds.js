const mongoose = require('mongoose');

require('dotenv').config({ path: '.env.local' });

async function getCreds() {
    await mongoose.connect(process.env.MONGODB_URI);
    const Employee = mongoose.model('Employee', new mongoose.Schema({}, { strict: false }), 'employees');
    
    const emps = await Employee.find({ 'personalDetails.firstName': { $in: ['Saket', 'Aniket', 'Rajesh', 'Amit', 'Sunita'] } });
    
    emps.forEach(e => {
        console.log(`Name: ${e.personalDetails.firstName} ${e.personalDetails.lastName}`);
        console.log(`Email (Login): ${e.email || e.workEmail || e.personalDetails?.email}`);
        console.log(`Password is typically: password123 or whatever you used when creating them.`);
        console.log('-------------------------');
    });
    
    process.exit(0);
}

getCreds().catch(console.error);
