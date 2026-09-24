require('dotenv').config({ path: 'C:/Users/Admin/hrms1/.env.local' });
const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

async function resetAbhiPassword() {
    const uri = process.env.MONGODB_URI;
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hrms_production');
        
        const newPassword = "admin123";
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        // Check Employees collection using personalDetails.email
        let empResult = await db.collection("employees").updateOne(
            { "personalDetails.email": "abhi@gmail.com" },
            { $set: { password: hashedPassword } }
        );
        
        console.log(`Updated password for Abhijit in Employees: ${empResult.modifiedCount}`);
    } catch (e) {
        console.error(e);
    } finally {
        await client.close();
    }
}
resetAbhiPassword();