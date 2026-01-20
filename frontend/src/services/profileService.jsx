// frontend/src/services/profileService.js
import api from './api';

export const profileService = {
  // Get user profile
  getProfile: async () => {
    const response = await api.get('/profile');
    return response;
  },

  // Update profile
  updateProfile: async (profileData) => {
    const response = await api.put('/profile', profileData);
    return response;
  },

  // Update stats
  updateStats: async (statsData) => {
    const response = await api.post('/profile/stats', statsData);
    return response;
  },

  // Get achievements
  getAchievements: async () => {
    const response = await api.get('/profile/achievements');
    return response;
  }
};

export default profileService;