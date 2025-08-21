import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Sessions API
export const getSessions = () => {
  return axios.get(`${API_BASE_URL}/sessions`);
};

export const createSession = (sessionData) => {
  return axios.post(`${API_BASE_URL}/sessions`, sessionData);
};

export const getSession = (id) => {
  return axios.get(`${API_BASE_URL}/sessions/${id}`);
};

export const generateQuestions = (id, count = 5) => {
  return axios.post(`${API_BASE_URL}/sessions/${id}/generate-questions`, { count });
};

export const deleteSession = (id) => {
  return axios.delete(`${API_BASE_URL}/sessions/${id}`);
};

// Questions API
export const updateQuestion = (id, questionData) => {
  return axios.put(`${API_BASE_URL}/questions/${id}`, questionData);
};

export const generateExplanation = (id) => {
  return axios.post(`${API_BASE_URL}/questions/${id}/generate-explanation`);
};

export const deleteQuestion = (id) => {
  return axios.delete(`${API_BASE_URL}/questions/${id}`);
};