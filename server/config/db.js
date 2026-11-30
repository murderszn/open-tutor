import mongoose from 'mongoose';

let bucket = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('[DB] WARNING: MONGODB_URI is not set. Database operations will fail.');
    return null;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: process.env.NODE_ENV !== 'production',
    });
    console.log(`[DB] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
    
    // Initialize GridFS bucket for file uploads
    const db = mongoose.connection.db;
    bucket = new mongoose.mongo.GridFSBucket(db, {
      bucketName: 'assignment_files'
    });

    return conn;
  } catch (error) {
    console.error(`[DB] Error connecting to MongoDB: ${error.message}`);
    if (process.env.NODE_ENV === 'production') {
      // In production, failure to connect should alert monitoring
      process.exit(1);
    }
    return null;
  }
}

export function getFileBucket() {
  if (!bucket && mongoose.connection.readyState === 1) {
    bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'assignment_files'
    });
  }
  return bucket;
}
