import mongoose from 'mongoose';
import Question from '../models/questionModel.js';

const getMongoUri = () => process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/QuizApp';

const run = async () => {
  try {
    const uri = getMongoUri();
    await mongoose.connect(uri, { autoIndex: false });

    const technology = 'HTML';
    const level = 'easy';
    const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const techPattern = new RegExp(`^${escapeRegExp(String(technology).trim())}$`, 'i');

    const pipeline = [
      { $match: { technology: techPattern, level } },
      { $group: { _id: "$question", doc: { $first: "$$ROOT" } } },
      { $replaceRoot: { newRoot: "$doc" } },
      { $limit: 20 },
      { $project: { question: 1, options: 1, correctIndex: 1 } }
    ];

    const res = await Question.aggregate(pipeline);
    console.log('Aggregate count:', res.length);
    console.log('Sample:', JSON.stringify(res.slice(0,5), null, 2));

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error', err.message || err);
    process.exit(1);
  }
};

run();
