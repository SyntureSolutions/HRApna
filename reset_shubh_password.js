require('dotenv').config({ path: 'C:/Users/Admin/hrms1/.env.local' });
const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

async function resetShubhPassword() {
    const uri = process.env.MONGODB_URI;
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hrms_production');
        
        const newPassword = "password123";
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        // Check Employees collection using personalDetails.email
        let empResult = await db.collection("employees").updateOne(
            { "personalDetails.email": "shubh@gmail.com" },
            { $set: { password: hashedPassword } }
        );
        
        console.log(`Updated password for Shubh in Employees: ${empResult.modifiedCount}`);
        
        if (empResult.modifiedCount === 0) {
            // Also check users collection just in case
            let userResult = await db.collection("users").updateOne(
                { email: "shubh@gmail.com" },
                { $set: { password: hashedPassword } }
            );
            console.log(`Updated password for Shubh in Users: ${userResult.modifiedCount}`);
        }
    } catch (e) {
        console.error(e);
    } finally {
        await client.close();
    }
}
resetShubhPassword();