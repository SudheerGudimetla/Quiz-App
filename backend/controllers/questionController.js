import Question from '../models/questionModel.js';

// Public: list questions by technology and optional level and limit
export async function listQuestions(req, res) {
  try {
    const { technology, level, limit = 15 } = req.query;
    if (!technology) {
      return res.status(400).json({ success: false, message: 'technology is required' });
    }

    // Do a case-insensitive exact match for technology to be forgiving
    const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const techPattern = new RegExp(`^${escapeRegExp(String(technology).trim())}$`, 'i');

    // Build match stage. Accept frontend names (basic/intermediate/advanced)
    // and map them to backend levels (easy/medium/hard). Also accept easy/medium/hard directly.
    const mapLevel = (l) => {
      if (!l) return null;
      const v = String(l).trim().toLowerCase();
      if (v === 'basic' || v === 'easy') return 'easy';
      if (v === 'intermediate' || v === 'medium') return 'medium';
      if (v === 'advanced' || v === 'hard') return 'hard';
      return v; // pass-through unknown values
    };

    const match = { technology: techPattern };
    const mappedLevel = mapLevel(level);
    if (mappedLevel) match.level = mappedLevel;

    // If caller requests shuffle=true, we'll sample randomly; otherwise return the first N unique questions
    const shuffle = String(req.query.shuffle || '').toLowerCase() === 'true';
    const size = Number(limit) || 15;

    // Aggregation: match -> group by question text (dedupe) -> replaceRoot with the chosen doc -> optional sample/limit -> project
    const pipeline = [
      { $match: match },
      { $group: { _id: "$question", doc: { $first: "$$ROOT" } } },
      { $replaceRoot: { newRoot: "$doc" } },
    ];

    if (shuffle) {
      pipeline.push({ $sample: { size } });
    } else {
      pipeline.push({ $limit: size });
    }

    pipeline.push({ $project: { question: 1, options: 1, correctIndex: 1 } });

    const items = await Question.aggregate(pipeline);

    const data = items.map(it => ({
      _id: it._id,
      question: it.question,
      options: it.options,
      correctIndex: it.correctIndex,
    }));

    return res.json({ success: true, questions: data });
  } catch (err) {
    console.error('listQuestions error', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

// Admin or management endpoint: create a question
export async function createQuestion(req, res) {
  try {
    const { technology, level, question, options, correctIndex, tags } = req.body;
    if (!technology || !question || !Array.isArray(options) || options.length !== 4 || correctIndex === undefined) {
      return res.status(400).json({ success: false, message: 'Missing fields or invalid options' });
    }

    const created = await Question.create({ technology, level, question, options, correctIndex, tags });
    return res.status(201).json({ success: true, question: created });
  } catch (err) {
    console.error('createQuestion error', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

// Return counts by level for a given technology
export async function getQuestionCountsByLevel(req, res) {
  try {
    const { technology } = req.query;
    if (!technology) return res.status(400).json({ success: false, message: 'technology is required' });

    const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&");
    const techPattern = new RegExp(`^${escapeRegExp(String(technology).trim())}$`, 'i');

    const pipeline = [
      { $match: { technology: techPattern } },
      { $group: { _id: "$level", count: { $sum: 1 } } }
    ];

    const results = await Question.aggregate(pipeline);
    // Map DB levels (easy/medium/hard or basic/medium/advanced) to frontend keys basic/intermediate/advanced
    const counts = { basic: 0, intermediate: 0, advanced: 0 };
    results.forEach(r => {
      const dbLevel = String(r._id || '').toLowerCase();
      if (dbLevel === 'easy') counts.basic += r.count;
      else if (dbLevel === 'medium') counts.intermediate += r.count;
      else if (dbLevel === 'hard') counts.advanced += r.count;
      else if (dbLevel === 'basic') counts.basic += r.count;
      else if (dbLevel === 'intermediate') counts.intermediate += r.count;
      else if (dbLevel === 'advanced') counts.advanced += r.count;
      // unknown levels are ignored
    });

    return res.json({ success: true, counts });
  } catch (err) {
    console.error('getQuestionCountsByLevel error', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
