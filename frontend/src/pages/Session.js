import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSession, generateQuestions, generateExplanation, updateQuestion, deleteQuestion } from '../services/api';
import QuestionAccordion from '../components/QuestionAccordion';

const Session = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [questionCount, setQuestionCount] = useState(5);

  useEffect(() => {
    fetchSession();
  }, [id]);

  const fetchSession = async () => {
    try {
      const response = await getSession(id);
      setSession(response.data);
    } catch (error) {
      console.error('Error fetching session:', error);
      alert('Failed to load session');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuestions = async () => {
    setGenerating(true);
    try {
      const response = await generateQuestions(id, questionCount);
      setSession(prev => ({
        ...prev,
        questions: [...prev.questions, ...response.data]
      }));
      alert('Questions generated successfully!');
    } catch (error) {
      console.error('Error generating questions:', error);
      alert('Failed to generate questions');
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdateQuestion = (updatedQuestion) => {
    setSession(prev => ({
      ...prev,
      questions: prev.questions.map(q =>
        q._id === updatedQuestion._id ? updatedQuestion : q
      )
    }));
  };

  const handleDeleteQuestion = async (questionId) => {
    try {
      await deleteQuestion(questionId);
      setSession(prev => ({
        ...prev,
        questions: prev.questions.filter(q => q._id !== questionId)
      }));
    } catch (error) {
      console.error('Error deleting question:', error);
      alert('Failed to delete question');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800">Session not found</h2>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">{session.title}</h1>
          <p className="text-gray-600">
            {session.jobRole} • {session.experienceLevel} level
          </p>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
        >
          Back to Dashboard
        </button>
      </div>

      {/* Question Generation Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Generate Questions</h2>
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of questions to generate
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={questionCount}
              onChange={(e) => setQuestionCount(parseInt(e.target.value))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={handleGenerateQuestions}
            disabled={generating}
            className="bg-green-500 text-white px-6 py-2 rounded-md hover:bg-green-600 disabled:opacity-50"
          >
            {generating ? 'Generating...' : 'Generate Questions'}
          </button>
        </div>
      </div>

      {/* Questions List */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Questions</h2>
        
        {session.questions.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-600 mb-4">No questions yet. Generate some to get started!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Pinned Questions First */}
            {session.questions
              .filter(q => q.isPinned)
              .map(question => (
                <QuestionAccordion
                  key={question._id}
                  question={question}
                  onUpdate={handleUpdateQuestion}
                  onDelete={handleDeleteQuestion}
                />
              ))}
            
            {/* Unpinned Questions */}
            {session.questions
              .filter(q => !q.isPinned)
              .map(question => (
                <QuestionAccordion
                  key={question._id}
                  question={question}
                  onUpdate={handleUpdateQuestion}
                  onDelete={handleDeleteQuestion}
                />
              ))}
          </div>
        )}
      </div>

      {/* Session Info */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">Session Information</h3>
        <p className="text-sm text-gray-600">
          Created: {new Date(session.createdAt).toLocaleString()}
        </p>
        <p className="text-sm text-gray-600">
          Last updated: {new Date(session.updatedAt).toLocaleString()}
        </p>
        <p className="text-sm text-gray-600">
          Total questions: {session.questions.length}
        </p>
        <p className="text-sm text-gray-600">
          Pinned questions: {session.questions.filter(q => q.isPinned).length}
        </p>
      </div>
    </div>
  );
};

export default Session;