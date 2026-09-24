require('dotenv').config({ path: 'C:/Users/Admin/hrms1/.env.local' });
const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

async function resetPassword() {
    const uri = process.env.MONGODB_URI;
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hrms_production');
        
        const email = "abhi@gmail.com";
        const newPassword = "admin123";
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        // Check Users collection
        let userResult = await db.collection("users").updateOne(
            { email: email },
            { $set: { password: hashedPassword } }
        );
        
        // Check Employees collection
        let empResult = await db.collection("employees").updateOne(
            { email: email },
            { $set: { password: hashedPassword } }
        );
        
        console.log(`Updated in Users: ${userResult.modifiedCount}`);
        console.log(`Updated in Employees: ${empResult.modifiedCount}`);
        
        const user = await db.collection("users").findOne({ email: email });
        const emp = await db.collection("employees").findOne({ email: email });
        
        if (!user && !emp) {
            console.log("User not found in DB at all!");
        } else {
            console.log("Found user/emp. Password reset successful.");
            if(user) console.log("User Role: ", user.role);
            if(emp) console.log("Emp Role: ", emp.role);
        }
    } catch (e) {
        console.error(e);
    } finally {
        await client.close();
    }
}
resetPassword();