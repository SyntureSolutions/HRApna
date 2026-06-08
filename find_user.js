const mongoose = require("mongoose");

async function checkUser() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/hrms");
  const users = await mongoose.connection.collection("users").find({ email: "chinmaybelpatre@gmail.com" }).toArray();
  console.log("USERS:", users);
  process.exit(0);
}

checkUser();
