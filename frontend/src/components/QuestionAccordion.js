import React, { useState } from 'react';
import { generateExplanation, updateQuestion } from '../services/api';

const QuestionAccordion = ({ question, onUpdate, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [localAnswer, setLocalAnswer] = useState(question.answer || '');
  const [saveStatus, setSaveStatus] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleGenerateExplanation = async () => {
    setIsGenerating(true);
    try {
      console.log('Generating explanation for question:', question._id);
      const response = await generateExplanation(question._id);
      console.log('Explanation generated successfully:', response.data);
      onUpdate(response.data);
    } catch (error) {
      console.error('Error generating explanation:', error);
      console.error('Error details:', error.response?.data);
      alert('Failed to generate explanation: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveAnswer = async () => {
    try {
      setIsSaving(true);
      setSaveStatus('Saving...');
      console.log('Saving answer for question:', question._id);
      console.log('Answer content:', localAnswer);
      
      const response = await updateQuestion(question._id, { answer: localAnswer });
      console.log('Save response:', response.data);
      
      onUpdate(response.data);
      setSaveStatus('Saved successfully!');
      
      // Clear success message after 2 seconds
      setTimeout(() => setSaveStatus(''), 2000);
    } catch (error) {
      console.error('Error saving answer:', error);
      console.error('Error response:', error.response?.data);
      setSaveStatus('Error saving!');
      alert('Failed to save answer: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePin = async () => {
    try {
      console.log('Toggling pin for question:', question._id, 'Current pin status:', question.isPinned);
      const response = await updateQuestion(question._id, { isPinned: !question.isPinned });
      console.log('Pin toggle response:', response.data);
      onUpdate(response.data);
    } catch (error) {
      console.error('Error toggling pin:', error);
      console.error('Error response:', error.response?.data);
      alert('Failed to toggle pin status: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteQuestion = async () => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        console.log('Deleting question:', question._id);
        await onDelete(question._id);
        console.log('Question deleted successfully');
      } catch (error) {
        console.error('Error deleting question:', error);
        alert('Failed to delete question: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  return (
    <div className="border rounded-lg mb-4 overflow-hidden">
      <div 
        className="p-4 bg-white flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 className="font-medium text-gray-800 flex-1 pr-4">{question.questionText}</h3>
        <div className="flex items-center space-x-2">
          {question.isPinned && (
            <span className="text-yellow-500" title="Pinned question">
              📌
            </span>
          )}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              handleTogglePin();
            }}
            className="text-gray-500 hover:text-yellow-500 text-sm px-2 py-1 rounded hover:bg-yellow-50 transition-colors"
            title={question.isPinned ? 'Unpin question' : 'Pin question'}
          >
            {question.isPinned ? 'Unpin' : 'Pin'}
          </button>
          <span className="text-gray-400">{isExpanded ? '▲' : '▼'}</span>
        </div>
      </div>
      
      {isExpanded && (
        <div className="p-4 bg-gray-50">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Your Answer</label>
            <textarea
              value={localAnswer}
              onChange={(e) => setLocalAnswer(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              rows="4"
              placeholder="Type your answer here..."
            />
            <div className="mt-2 flex justify-between items-center">
              <span className={`text-sm ${
                saveStatus.includes('Error') ? 'text-red-600' : 
                saveStatus.includes('Saved') ? 'text-green-600' : 'text-gray-600'
              }`}>
                {saveStatus}
              </span>
              <button
                onClick={handleSaveAnswer}
                disabled={isSaving}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSaving ? 'Saving...' : 'Save Answer'}
              </button>
            </div>
          </div>
          
          {question.aiExplanation && (
            <div className="mb-4">
              <h4 className="font-medium text-gray-700 mb-2">AI Explanation</h4>
              <div className="p-3 bg-blue-50 rounded-md border border-blue-100">
                <p className="text-gray-700 whitespace-pre-wrap">{question.aiExplanation}</p>
              </div>
            </div>
          )}
          
          <div className="flex justify-between">
            <button
              onClick={handleGenerateExplanation}
              disabled={isGenerating}
              className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Generate AI-powered explanation and answer"
            >
              {isGenerating ? 'Generating...' : 'Generate AI Explanation'}
            </button>
            
            <button
              onClick={handleDeleteQuestion}
              className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
              title="Delete this question"
            >
              Delete Question
            </button>
          </div>

          {/* Debug info - remove in production */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-4 p-2 bg-gray-100 rounded text-xs text-gray-600">
              <p><strong>Debug Info:</strong> Question ID: {question._id}</p>
              <p>Session ID: {question.session?._id || 'N/A'}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionAccordion;