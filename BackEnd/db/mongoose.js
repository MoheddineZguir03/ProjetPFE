import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/docextract';

export async function connectDB() {
  await mongoose.connect(MONGO_URI);
  console.log(`   DB MongoDB : ${MONGO_URI}`);
}
