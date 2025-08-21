const express = require('express');
const auth = require('../middleware/auth');
const Question = require('../models/Question');
const InterviewSession = require('../models/InterviewSession');
const { generateAnswerExplanation } = require('../utils/gemini');

const router = express.Router();

// Test endpoint - ADD THIS
router.get('/test', (req, res) => {
  res.json({ message: 'Question routes are working!' });
});

// Update a question (answer, pin status, etc.)
router.put('/:id', auth, async (req, res) => {
  try {
    const { answer, isPinned } = req.body;
    const question = await Question.findById(req.params.id).populate('session');

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Check if the user owns this question
    if (question.session.user.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (answer !== undefined) question.answer = answer;
    if (isPinned !== undefined) question.isPinned = isPinned;

    await question.save();
    res.json(question);
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate AI explanation for a question
router.post('/:id/generate-explanation', auth, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate('session');

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Check if the user owns this question
    if (question.session.user.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { answer, explanation } = await generateAnswerExplanation(question.questionText);
    
    question.answer = answer;
    question.aiExplanation = explanation;
    await question.save();

    res.json(question);
  } catch (error) {
    console.error('Generate explanation error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete a question
router.delete('/:id', auth, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate('session');

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Check if the user owns this question
    if (question.session.user.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Question.findByIdAndDelete(req.params.id);
    
    // Remove question from session
    await InterviewSession.findByIdAndUpdate(
      question.session._id,
      { $pull: { questions: req.params.id } }
    );

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;