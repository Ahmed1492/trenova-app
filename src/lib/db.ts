import mongoose from "mongoose";

const DB_NAME = process.env.DATA_BASE_NAME || "wix_user_orders";

// Reuse connection across hot reloads in dev
let cached = (global as any).__mongoose;
if (!cached) cached = (global as any).__mongoose = { conn: null, promise: null };

export async function connectDB() {
  const MONGODB_URL = process.env.MONGODB_URL;
  // Checked here, not at import time, so a missing variable fails the request
  // that needs the database instead of the whole build.
  if (!MONGODB_URL) throw new Error("MONGODB_URL is not defined in .env");

  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    // dbName instead of `${url}/${name}`: works when the URL has a path or ?options
    cached.promise = mongoose
      .connect(MONGODB_URL, { dbName: DB_NAME, bufferCommands: false })
      .catch((e) => {
        cached.promise = null; // allow a retry on the next request
        throw e;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
