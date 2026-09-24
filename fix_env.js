const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/.env.local';
let content = fs.readFileSync(filePath, 'utf8');

const oldUriRegex = /MONGODB_URI=mongodb\+srv:\/\/.*?(?=\r?\n|$)/g;
const newUri = 'MONGODB_URI=mongodb://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@ac-ktamtjf-shard-00-00.fqf0bni.mongodb.net:27017,ac-ktamtjf-shard-00-01.fqf0bni.mongodb.net:27017,ac-ktamtjf-shard-00-02.fqf0bni.mongodb.net:27017/hrms_production?ssl=true&replicaSet=atlas-x3kbl8-shard-0&authSource=admin&retryWrites=true&w=majority&appName=Cluster0';

if (content.match(oldUriRegex)) {
    content = content.replace(oldUriRegex, newUri);
} else {
    content += '\n' + newUri + '\n';
}

fs.writeFileSync(filePath, content, 'utf8');
console.log("Updated MONGODB_URI in .env.local!");