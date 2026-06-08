const mongoose = require('mongoose');

const MONGODB_URI = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";

async function fixIndex() {
    try {
        console.log("🚀 Connecting to MongoDB...");
        await mongoose.connect(MONGODB_URI);
        console.log("✅ Connected!");

        // Drop the index from the organizations collection
        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();
        const orgsCollectionExists = collections.some(col => col.name === 'organizations');

        if (orgsCollectionExists) {
            console.log("Found 'organizations' collection. Checking indexes...");
            const orgsCollection = db.collection('organizations');
            const indexes = await orgsCollection.indexes();
            console.log("Current indexes:", indexes);

            const hasEmailIndex = indexes.some(idx => idx.name === 'email_1');
            if (hasEmailIndex) {
                console.log("Dropping email_1 index...");
                await orgsCollection.dropIndex('email_1');
                console.log("✅ Successfully dropped email_1 index!");
            } else {
                console.log("email_1 index not found. No index cleanup needed.");
            }
        } else {
            console.log("'organizations' collection does not exist yet.");
        }

        process.exit(0);
    } catch (error) {
        console.error("❌ Index Fix Failed:", error);
        process.exit(1);
    }
}

fixIndex();
