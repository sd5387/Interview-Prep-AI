const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InterviewSession',
    required: true
  },
  questionText: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    default: ''
  },
  aiExplanation: {
    type: String,
    default: ''
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  category: {
    type: String,
    default: 'technical'
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Question', QuestionSchema);