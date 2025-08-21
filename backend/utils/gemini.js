const axios = require('axios');

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
const API_KEY = process.env.GEMINI_API_KEY;

const generateQuestions = async (jobRole, experienceLevel, count = 5) => {
  try {
    console.log('=== GEMINI API DEBUG ===');
    console.log('Job Role:', jobRole);
    console.log('Experience Level:', experienceLevel);
    console.log('Count:', count);
    console.log('API Key exists:', !!API_KEY);

    // Use test data if Gemini API key is not configured
    if (!API_KEY || API_KEY === 'your_actual_gemini_api_key_here') {
      console.log('Using test questions (Gemini API key not configured)');
      return getTestQuestions(jobRole, experienceLevel, count);
    }

    console.log('Using Gemini AI for question generation...');
    
    const prompt = `Generate ${count} technical interview questions for a ${experienceLevel} level ${jobRole} position. 
    Return only the questions as a JSON array of strings, without any additional text or formatting.
    Example: ["Question 1", "Question 2", "Question 3"]`;

    const response = await axios.post(
      `${GEMINI_API_URL}?key=${API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000,
        }
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    const generatedText = response.data.candidates[0].content.parts[0].text;
    console.log('Raw Gemini response:', generatedText);
    
    // Clean the response and parse as JSON
    const cleanedText = generatedText.replace(/```json|```/g, '').trim();
    const questions = JSON.parse(cleanedText);
    
    console.log('Successfully generated questions:', questions);
    return questions;
  } catch (error) {
    console.error('Error generating questions:', error.message);
    console.error('Error response:', error.response?.data);
    
    // Fallback to test questions if Gemini API fails
    console.log('Falling back to test questions due to API error');
    return getTestQuestions(jobRole, experienceLevel, count);
  }
};

const generateAnswerExplanation = async (question) => {
  try {
    console.log('Generating explanation for question:', question);
    
    if (!API_KEY || API_KEY === 'your_actual_gemini_api_key_here') {
      console.log('Using test explanation (Gemini API key not configured)');
      return getTestExplanation();
    }

    const prompt = `Provide a concise explanation and model answer for the following interview question: "${question}"
    Return a JSON object with two fields: "answer" and "explanation".
    The answer should be a comprehensive response to the question.
    The explanation should break down the key concepts and why this answer is effective.`;

    const response = await axios.post(
      `${GEMINI_API_URL}?key=${API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000,
        }
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    const generatedText = response.data.candidates[0].content.parts[0].text;
    const cleanedText = generatedText.replace(/```json|```/g, '').trim();
    const resultData = JSON.parse(cleanedText);
    
    console.log('Successfully generated explanation');
    return resultData;
  } catch (error) {
    console.error('Error generating explanation:', error.message);
    console.error('Error response:', error.response?.data);
    
    return getTestExplanation();
  }
};

// Helper functions for test data
function getTestQuestions(jobRole, experienceLevel, count) {
  const testQuestions = {
    'Frontend Developer': {
      'entry': [
        'What is HTML and what is its purpose in web development?',
        'Explain the difference between CSS margin and padding',
        'What is JavaScript and how is it used in web applications?'
      ],
      'mid': [
        'Explain the concept of React hooks and provide examples',
        'What is the virtual DOM and how does it improve performance?',
        'Describe different CSS positioning techniques'
      ],
      'senior': [
        'What are some performance optimization techniques for web applications?',
        'Explain different state management patterns in large applications',
        'What are web security best practices you implement?'
      ]
    },
    'Backend Developer': {
      'entry': [
        'What is a REST API and how does it work?',
        'Explain the difference between SQL and NoSQL databases',
        'What is Node.js and what are its advantages?'
      ],
      'mid': [
        'How does database indexing improve performance?',
        'Explain different API authentication methods',
        'What techniques would you use for server scaling?'
      ],
      'senior': [
        'Explain microservices architecture and its benefits',
        'What is database sharding and when would you use it?',
        'Describe system design patterns for high availability'
      ]
    }
  };

  const questions = testQuestions[jobRole]?.[experienceLevel] || [
    'What are your strengths as a developer?',
    'Describe a challenging project you worked on',
    'How do you approach problem-solving?'
  ];
  return questions.slice(0, count);
}

function getTestExplanation() {
  return {
    answer: "This is a sample answer. Please check your Gemini API configuration for AI-generated responses.",
    explanation: "This is a sample explanation. The AI would normally provide detailed insights about the question concepts and best practices for answering."
  };
}

module.exports = {
  generateQuestions,
  generateAnswerExplanation
};