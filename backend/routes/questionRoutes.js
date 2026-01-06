import express from 'express';
import { listQuestions, createQuestion, getQuestionCountsByLevel } from '../controllers/questionController.js';
import Question from '../models/questionModel.js';

const router = express.Router();

// Public GET: /api/questions?technology=HTML&limit=15
router.get('/', listQuestions);

// Debug: return all questions (no query required)
router.get('/all', async (req, res) => {
	try {
		const items = await Question.find({}).limit(100).lean();
		return res.json({ success: true, count: items.length, questions: items });
	} catch (err) {
		console.error('error /api/questions/all', err);
		return res.status(500).json({ success: false });
	}
});

// GET /api/questions/counts?technology=HTML
router.get('/counts', getQuestionCountsByLevel);

// POST to create a question (optionally protect this with auth middleware in future)
router.post('/', createQuestion);

export default router;
