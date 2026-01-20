// backend/controllers/profile.controller.js
const User = require('../models/user.model');
const Progress = require('../models/progress.model');

// Get user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Get user's case history
    const caseHistory = await Progress.find({ userId: user._id })
      .sort({ startTs: -1 })
      .limit(10)
      .select('caseId currentLevel score completed startTs completedAt');

    res.json({
      success: true,
      profile: {
        _id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        profile: user.profile,
        stats: user.stats,
        preferences: user.preferences,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt,
        caseHistory: caseHistory
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get profile',
      details: error.message
    });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const {
      displayName,
      bio,
      location,
      gender,
      avatarUrl,
      theme,
      notifications
    } = req.body;

    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Update fields
    if (displayName !== undefined) user.displayName = displayName;
    if (bio !== undefined) user.profile.bio = bio;
    if (location !== undefined) user.profile.location = location;
    if (gender !== undefined) user.profile.gender = gender;
    if (avatarUrl !== undefined) user.profile.avatarUrl = avatarUrl;
    if (theme !== undefined) user.preferences.theme = theme;
    if (notifications !== undefined) user.preferences.notifications = notifications;

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        profile: user.profile,
        preferences: user.preferences
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update profile',
      details: error.message
    });
  }
};

// Update user stats (called after case completion)
exports.updateStats = async (req, res) => {
  try {
    const { casesSolved, score, completed } = req.body;

    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Update stats
    user.stats.casesAttempted += 1;
    if (completed) {
      user.stats.casesSolved += 1;
    }
    user.stats.totalScore += score || 0;
    user.stats.averageScore = user.stats.totalScore / user.stats.casesAttempted;
    user.stats.solveRate = (user.stats.casesSolved / user.stats.casesAttempted) * 100;

    await user.save();

    res.json({
      success: true,
      message: 'Stats updated successfully',
      stats: user.stats
    });
  } catch (error) {
    console.error('Update stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update stats',
      details: error.message
    });
  }
};

// Get user achievements
exports.getAchievements = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Calculate achievements based on user stats
    const achievements = [
      {
        id: 'first_case',
        title: 'First Case',
        description: 'Solved your first case',
        unlocked: user.stats.casesSolved >= 1,
        icon: 'trophy'
      },
      {
        id: 'sharp_eye',
        title: 'Sharp Eye',
        description: 'Achieved 80% solve rate',
        unlocked: user.stats.solveRate >= 80,
        icon: 'target'
      },
      {
        id: 'veteran',
        title: 'Veteran Detective',
        description: 'Solved 10 cases',
        unlocked: user.stats.casesSolved >= 10,
        icon: 'shield'
      },
      {
        id: 'perfectionist',
        title: 'Perfectionist',
        description: 'Achieved a perfect score (1000)',
        unlocked: user.stats.averageScore >= 1000,
        icon: 'star'
      },
      {
        id: 'speed_demon',
        title: 'Speed Demon',
        description: 'Solved a case in under 30 minutes',
        unlocked: false, // Would need to track this separately in Progress model
        icon: 'clock'
      },
      {
        id: 'detective_elite',
        title: 'Detective Elite',
        description: 'Solved 5 cases',
        unlocked: user.stats.casesSolved >= 5,
        icon: 'shield'
      },
      {
        id: 'master_detective',
        title: 'Master Detective',
        description: 'Achieved 90% solve rate',
        unlocked: user.stats.solveRate >= 90,
        icon: 'trophy'
      },
      {
        id: 'high_scorer',
        title: 'High Scorer',
        description: 'Achieved average score above 800',
        unlocked: user.stats.averageScore >= 800,
        icon: 'star'
      }
    ];

    res.json({
      success: true,
      achievements: achievements
    });
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get achievements',
      details: error.message
    });
  }
};

module.exports = {
  getProfile: exports.getProfile,
  updateProfile: exports.updateProfile,
  updateStats: exports.updateStats,
  getAchievements: exports.getAchievements
};