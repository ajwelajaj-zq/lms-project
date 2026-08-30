const mongoose = require("mongoose");
const seedDatabase = require("./seedData");

let mongodInstance = null;

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI;

  if (primaryUri) {
    try {
      console.log("Attempting MongoDB connection to:", primaryUri);
      await mongoose.connect(primaryUri, {
        serverSelectionTimeoutMS: 3000,
      });
      console.log("MongoDB connected to primary instance:", mongoose.connection.host);
      await seedDatabase();
      return;
    } catch (err) {
      console.warn("Primary MongoDB connection failed:", err.message);
    }
  }

  // Try local MongoDB server on standard port
  try {
    await mongoose.connect("mongodb://localhost:27017/lms", {
      serverSelectionTimeoutMS: 1500,
    });
    console.log("MongoDB connected to localhost:27017");
    await seedDatabase();
    return;
  } catch (err) {
    // Expected if no local MongoDB service is running
  }

  // Try embedded mongodb-memory-server if supported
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
    return;
  } catch (memErr) {
    console.log("Embedded binary MongoDB not supported on this environment (e.g. Serverless/Vercel).");
    console.log("Activating zero-setup serverless mock store.");
    global.__USE_MOCK_STORE = true;
  }
};

module.exports = connectDB;
