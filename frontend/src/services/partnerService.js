import api from './api';

export const partnerService = {
  // Get hint
  getHint: async (progressId) => {
    return api.post(`/partner/${progressId}/hint`);
  },

  // Partner discovery
  partnerDiscovery: async (progressId, evidenceId) => {
    return api.post(`/partner/${progressId}/discovery`, { evidenceId });
  },
};