import mongoose from 'mongoose';

const OptionSchema = new mongoose.Schema({
  text: { type: String, required: true },
});

const QuestionSchema = new mongoose.Schema({
  technology: { type: String, required: true, trim: true },
  level: { type: String, trim: true, enum: ['basic','intermediate','advanced'], default: 'basic' },
  question: { type: String, required: true, trim: true },
  options: [{ type: String, required: true }], // array of 4 strings
  correctIndex: { type: Number, required: true, min: 0 },
  tags: [{ type: String }],
}, { timestamps: true });

const Question = mongoose.models.Question || mongoose.model('Question', QuestionSchema);
export default Question;
