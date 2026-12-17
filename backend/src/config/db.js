import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the provided connection URI.
 * Throws if the URI is missing or connection fails.
 */
export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is required.');
  }

  mongoose.set('strictQuery', true);
  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return connection;
}
