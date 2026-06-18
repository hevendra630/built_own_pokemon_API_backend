const mongoose = require("mongoose");

const connection = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb+srv://mulubage_db_user:Tp0EuEKRBK7vrBv9@batch4.5yb1q2z.mongodb.net/?appName=batch4";
    await mongoose.connect(uri);
    console.log("db connected");
  }
  catch(err){
    console.log("Database connection error:", err);
  }
}

module.exports = connection;