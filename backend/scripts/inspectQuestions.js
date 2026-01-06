import mongoose from 'mongoose';

const getMongoUri = () => process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/QuizApp';

const run = async () => {
  try {
    const uri = getMongoUri();
    await mongoose.connect(uri, { autoIndex: false });
    const col = mongoose.connection.collection('questions');

    const tech = 'HTML';
    const level = 'easy';
    const count = await col.countDocuments({ technology: tech, level });
    console.log(`Found ${count} documents for ${tech} / ${level}`);
    const sample = await col.find({ technology: tech, level }).limit(5).toArray();
    console.log('Sample:', JSON.stringify(sample, null, 2));

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error', err.message || err);
    process.exit(1);
  }
};

run();
