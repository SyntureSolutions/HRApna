const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

async function resetPasswords() {
    await mongoose.connect(process.env.MONGODB_URI);
    const Employee = mongoose.model('Employee', new mongoose.Schema({}, { strict: false }));
    const hash = await bcrypt.hash('password123', 10);
    const res = await Employee.updateMany(
        { 'personalDetails.email': { $in: ['saket@gmail.com', 'rajesh@apex.com'] } },
        { $set: { password: hash } }
    );
    console.log('Updated employees:', res.modifiedCount);
    process.exit(0);
}
resetPasswords();
