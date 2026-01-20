import api from './api';

export const progressService = {
  // Start new case
  startCase: async (caseId) => {
    return api.post('/progress/start', { caseId });
  },

  // Get progress details
  getProgress: async (progressId) => {
    return api.get(`/progress/${progressId}`);
  },

  // Get available actions
  getAvailableActions: async (progressId) => {
    return api.get(`/progress/${progressId}/available-actions`);
  },

  // Check breakthroughs
  checkBreakthroughs: async (progressId) => {
    return api.post(`/progress/${progressId}/check-breakthroughs`);
  },

  // Submit solution
  submitSolution: async (progressId, solution) => {
    return api.post(`/progress/${progressId}/submit-solution`, solution);
  },

  // Get analytics
  getAnalytics: async (progressId) => {
    return api.get(`/progress/${progressId}/analytics`);
  },

  // Add note
  addNote: async (progressId, note) => {
    return api.post(`/progress/${progressId}/notes`, note);
  },

  // Update note
  updateNote: async (progressId, noteId, note) => {
    return api.put(`/progress/${progressId}/notes/${noteId}`, note);
  },

  // Delete note
  deleteNote: async (progressId, noteId) => {
    return api.delete(`/progress/${progressId}/notes/${noteId}`);
  },
};
