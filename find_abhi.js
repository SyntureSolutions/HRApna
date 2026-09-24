require('dotenv').config({ path: 'C:/Users/Admin/hrms1/.env.local' });
const { MongoClient } = require('mongodb');

async function findAbhi() {
    const uri = process.env.MONGODB_URI;
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hrms_production');
        
        // Search deeply in Employees collection
        const abhiEmp = await db.collection("employees").findOne({ 
            $or: [
                { "personalDetails.email": "abhi@gmail.com" },
                { "workEmail": "abhi@gmail.com" },
                { "email": "abhi@gmail.com" }
            ]
        });
        
        console.log("Found Employee:", JSON.stringify(abhiEmp, null, 2));
    } catch (e) {
        console.error(e);
    } finally {
        await client.close();
    }
}
findAbhi();