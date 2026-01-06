import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

const QUESTIONS_FILE = path.join(process.cwd(), 'backend', 'questions.json');

const getMongoUri = () => {
  // prefer environment variable, otherwise fall back to localhost
  return (
    process.env.MONGODB_URI || process.env.MONGO_URI || process.env.MONGODB_URL ||
    'mongodb://127.0.0.1:27017/QuizApp'
  );
};

const run = async () => {
  try {
    if (!fs.existsSync(QUESTIONS_FILE)) {
      console.error('questions.json not found at', QUESTIONS_FILE);
      process.exit(1);
    }

    const raw = fs.readFileSync(QUESTIONS_FILE, 'utf8');
    const questions = JSON.parse(raw);

    if (!Array.isArray(questions) || questions.length === 0) {
      console.error('No questions found in questions.json');
      process.exit(1);
    }

    const uri = getMongoUri();
    console.log('Connecting to MongoDB at', uri);
    await mongoose.connect(uri, { autoIndex: false });
    console.log('Connected. Upserting questions (will avoid duplicates by technology+question)...');

    const col = mongoose.connection.collection('questions');

    // Prepare bulk upsert operations to avoid creating duplicates
    const ops = questions.map((q) => {
      const filter = { technology: String(q.technology).trim(), question: String(q.question).trim() };
      const update = { $set: {
        technology: filter.technology,
        level: q.level || 'basic',
        question: filter.question,
        options: q.options,
        correctIndex: q.correctIndex,
        tags: q.tags || []
      } };
      return {
        updateOne: {
          filter,
          update,
          upsert: true
        }
      };
    });

    if (ops.length === 0) {
      console.log('No operations to perform.');
    } else {
      const bulkResult = await col.bulkWrite(ops, { ordered: false });
      const upserted = bulkResult.upsertedCount || 0;
      const modified = bulkResult.modifiedCount || 0;
      console.log(`Bulk upsert complete. upserted: ${upserted}, modified: ${modified}`);
    }

    // Show a sample query for the technology of the first question
    const tech = questions[0].technology;
    const sample = await col.find({ technology: tech }).limit(5).toArray();
    console.log(`Sample documents for technology='${tech}':`);
    console.log(JSON.stringify(sample, null, 2));

    await mongoose.disconnect();
    console.log('Done. Disconnected.');
    process.exit(0);
  } catch (err) {
    console.error('Error while seeding questions:', err.message || err);
    process.exit(1);
  }
};

run();
