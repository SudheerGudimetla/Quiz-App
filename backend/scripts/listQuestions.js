import mongoose from 'mongoose';
import Question from '../models/questionModel.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/QuizApp';

const run = async () => {
  try {
    await mongoose.connect(uri);
    const total = await Question.countDocuments();
    console.log('Total questions in DB:', total);
    const all = await Question.find({}).limit(20).lean();
    console.log(JSON.stringify(all, null, 2));
    await mongoose.disconnect();
  } catch (err) {
    console.error('Error', err);
    process.exit(1);
  }
};

run();
