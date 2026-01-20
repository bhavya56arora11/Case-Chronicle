import api from './api';

export const evidenceService = {
  // Get evidence by case
  getEvidenceByCase: async (caseId, progressId) => {
    return api.get(`/evidence/${caseId}?progressId=${progressId}`);
  },

  // Mark evidence as discovered
  markDiscovered: async (progressId, evidenceId, method = 'found', location = '') => {
    return api.post(`/evidence/${progressId}/mark`, { 
      evidenceId, 
      method, 
      location 
    });
  },

  // Connect evidence
  connectEvidence: async (progressId, fromEvidenceId, toEvidenceId, connectionType, notes) => {
    return api.post(`/evidence/${progressId}/connect`, {
      fromEvidenceId,
      toEvidenceId,
      connectionType,
      notes,
    });
  },

  // Get evidence connections
  getConnections: async (progressId) => {
    return api.get(`/evidence/${progressId}/connections`);
  },
};
