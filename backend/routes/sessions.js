const express = require('express');
const auth = require('../middleware/auth');
const InterviewSession = require('../models/InterviewSession');
const Question = require('../models/Question');
const { generateQuestions } = require('../utils/gemini');

const router = express.Router();

// Test endpoint - ADD THIS
router.get('/test', (req, res) => {
  res.json({ message: 'Session routes are working!' });
});

// Get all sessions for user
router.get('/', auth, async (req, res) => {
  try {
    const sessions = await InterviewSession.find({ user: req.userId })
      .populate('questions')
      .sort({ createdAt: -1 });
    
    res.json(sessions);
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new session
router.post('/', auth, async (req, res) => {
  try {
    const { title, jobRole, experienceLevel } = req.body;

    // Validate input
    if (!title || !jobRole || !experienceLevel) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const session = new InterviewSession({
      user: req.userId,
      title,
      jobRole,
      experienceLevel
    });

    await session.save();
    res.status(201).json(session);
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate questions for a session
router.post('/:id/generate-questions', auth, async (req, res) => {
  try {
    const { count = 5 } = req.body;
    const session = await InterviewSession.findOne({ 
      _id: req.params.id, 
      user: req.userId 
    });

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Generate questions using Gemini AI
    const questions = await generateQuestions(
      session.jobRole, 
      session.experienceLevel, 
      count
    );

    // Save questions to database
    const questionPromises = questions.map(async (questionText) => {
      const question = new Question({
        session: session._id,
        questionText
      });
      await question.save();
      session.questions.push(question._id);
      return question;
    });

    const savedQuestions = await Promise.all(questionPromises);
    await session.save();

    res.json(savedQuestions);
  } catch (error) {
    console.error('Generate questions error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get a specific session
router.get('/:id', auth, async (req, res) => {
  try {
    const session = await InterviewSession.findOne({
      _id: req.params.id,
      user: req.userId
    }).populate('questions');

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    res.json(session);
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a session
router.delete('/:id', auth, async (req, res) => {
  try {
    const session = await InterviewSession.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Also delete all associated questions
    await Question.deleteMany({ session: req.params.id });

    res.json({ message: 'Session deleted successfully' });
  } catch (error) {
    console.error('Delete session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;