const mongoose = require("mongoose");
const seedDatabase = require("./seedData");

let mongodInstance = null;

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI || "mongodb://localhost:27017/lms";

  try {
    console.log("Attempting MongoDB connection to:", primaryUri);
    // Try connecting with a short timeout first
    await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log("MongoDB connected to primary instance:", mongoose.connection.host);
    await seedDatabase();
  } catch (err) {
    console.log("Primary MongoDB not available. Starting embedded MongoDB server...");
    try {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      mongodInstance = await MongoMemoryServer.create({
        instance: {
          dbName: "lms",
        },
      });
      const uri = mongodInstance.getUri();
      console.log("Embedded MongoDB started at:", uri);
      await mongoose.connect(uri);
      console.log("MongoDB connected to embedded instance successfully!");
      await seedDatabase();
    } catch (memErr) {
      console.error("Failed to start embedded MongoDB:", memErr.message);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
