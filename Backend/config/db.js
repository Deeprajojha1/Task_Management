import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    // strictQuery blocks unknown filter keys and reduces accidental bad queries.
    mongoose.set("strictQuery", true);

    // Keep DB name configurable so it can differ across local/staging/prod.
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.DB_NAME || "Assesment",
    });

    console.log(`MongoDB connected (${mongoose.connection.name})`);
  } catch (error) {
    // Crash fast when DB connection fails so bad state never serves traffic.
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};
