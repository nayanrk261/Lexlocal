import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import mongoose from 'mongoose';

async function check() {
  await mongoose.connect(process.env.MONGODB_URI!);
  const db = mongoose.connection.db!;
  
  const total = await db.collection('chunks').countDocuments();
  console.log("Total chunks:", total);
  
  const bySource = await db.collection('chunks').aggregate([
    { $group: { _id: "$source", count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]).toArray();
  
  console.log("\nChunks by PDF:");
  bySource.forEach(s => console.log(`  ${s._id}: ${s.count} chunks`));
  
  await mongoose.disconnect();
}

check().catch(console.error);
