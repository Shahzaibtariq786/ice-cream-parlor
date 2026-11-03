const mongoose = require("mongoose");

async function connectDb() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database connected Successfully");
  } catch (error) {
    console.log(`An error occured while connecting to database: ${error}`);
  }
}

module.exports = connectDb;
