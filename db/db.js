import mongoose from "mongoose";
import envLoader from "../utils/envLoader.js";
envLoader(process.env["APP_ENV"]);

export async function connectDB() {
  const URI = process.env.MONGODB_URI;
  if (!URI) {
    throw new Error("MONGODB_URI environment variable is missing!");
  }
  try {
    await mongoose.connect(URI, {
      serverSelectionTimeoutMS: 20000,
    });
    console.log("Successfully connected to Coders Application Database!");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
}
