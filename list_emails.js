require('dotenv').config({ path: 'C:/Users/Admin/hrms1/.env.local' });
const { MongoClient } = require('mongodb');

async function listEmails() {
    const uri = process.env.MONGODB_URI;
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db('hrms_production');
        
        const users = await db.collection("users").find({}).project({ email: 1, role: 1 }).toArray();
        const emps = await db.collection("employees").find({}).project({ email: 1, role: 1 }).toArray();
        
        console.log("Users:", users);
        console.log("Employees:", emps);
    } catch (e) {
        console.error(e);
    } finally {
        await client.close();
    }
}
listEmails();