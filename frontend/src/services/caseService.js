import api from './api';

export const caseService = {
  // Get all cases
  getAllCases: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    return api.get(`/cases?${params}`);
  },

  getCases: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    return api.get(`/cases?${params}`);
  },

  getCaseOverview: async (caseId) => {
    return api.get(`/cases/${caseId}/overview`);
  },
};