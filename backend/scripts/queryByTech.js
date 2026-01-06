import mongoose from 'mongoose';
import Question from '../models/questionModel.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/QuizApp';

const run = async () => {
  try {
    await mongoose.connect(uri);
    const regex = new RegExp('^HTML$', 'i');
    const items = await Question.find({ technology: regex }).lean();
    console.log('Matches for HTML (case-insensitive):', items.length);
    console.log(JSON.stringify(items, null, 2));
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

run();
