import api from './api';

export const interrogationService = {
  // Start interrogation
  startInterrogation: async (caseId, witnessId, progressId) => {
    return api.post('/interrogation/start', {
      caseId,
      witnessId,
      progressId,
    });
  },

  // Send message
  sendMessage: async (transcriptId, message, presentedEvidence = []) => {
    return api.post(`/interrogation/${transcriptId}/message`, {
      message,
      presentedEvidence,
    });
  },

  // End interrogation
  endInterrogation: async (transcriptId) => {
    return api.post(`/interrogation/${transcriptId}/end`);
  },

  // Get transcript
  getTranscript: async (transcriptId) => {
    return api.get(`/interrogation/${transcriptId}`);
  },
};