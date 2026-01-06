import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';

const TECH_ITEMS = [
  'HTML',
  'CSS',
  'JavaScript',
  'React',
  'Java',
  'Python',
  'OOPs',
  'DSA'
];

const LEVELS = ['easy', 'medium', 'hard'];

const getMongoUri = () => {
  return (
    process.env.MONGODB_URI || process.env.MONGO_URI || process.env.MONGODB_URL ||
    'mongodb://127.0.0.1:27017/QuizApp'
  );
};

const run = async () => {
  try {
    const uri = getMongoUri();
    console.log('Connecting to MongoDB at', uri);
    await mongoose.connect(uri, { autoIndex: false });

    const col = mongoose.connection.collection('questions');
    const result = {};

    for (const tech of TECH_ITEMS) {
      result[tech] = {};
      for (const level of LEVELS) {
        const count = await col.countDocuments({ technology: tech, level });
        result[tech][level] = count;
      }
    }

    console.log('Counts per technology / level:');
    console.log(JSON.stringify(result, null, 2));

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error counting documents:', err.message || err);
    process.exit(1);
  }
};

run();
