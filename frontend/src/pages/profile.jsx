import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User, Award, Settings, Camera, ArrowLeft, Trophy, Target,
  Clock, MapPin, Shield, TrendingUp, Loader2, Save
} from 'lucide-react';
import { useAuth } from '../context/authContext';
import { useToast } from '../hooks/useToast';
import { profileService } from '../services/profileService';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Separator } from '../components/ui/separator';

const Profile = () => {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const { success, error: showError } = useToast();

  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [achievements, setAchievements] = useState([]);

  const [formData, setFormData] = useState({
    displayName: '',
    bio: '',
    location: '',
    gender: 'prefer-not-to-say',
    theme: 'dark',
    notifications: true
  });

  useEffect(() => {
    loadProfile();
    loadAchievements();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await profileService.getProfile();
      if (response.success) {
        setProfileData(response.profile);
        setFormData({
          displayName: response.profile.displayName || '',
          bio: response.profile.profile?.bio || '',
          location: response.profile.profile?.location || '',
          gender: response.profile.profile?.gender || 'prefer-not-to-say',
          theme: response.profile.preferences?.theme || 'dark',
          notifications: response.profile.preferences?.notifications !== false
        });
      }
    } catch (error) {
      showError('Load Failed', 'Could not load profile data');
    } finally {
      setLoading(false);
    }
  };

  const loadAchievements = async () => {
    try {
      const response = await profileService.getAchievements();
      if (response.success) {
        setAchievements(response.achievements);
      }
    } catch (error) {
      console.error('Failed to load achievements:', error);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await profileService.updateProfile(formData);
      if (response.success) {
        updateUser(response.user);
        success('Saved', 'Profile updated successfully');
      }
    } catch (error) {
      showError('Save Failed', error.error || 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    success('Logged Out', 'See you again, detective');
    setTimeout(() => {
      navigate('/');
    }, 500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-detective flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  const stats = profileData?.stats || {
    casesSolved: 0,
    casesAttempted: 0,
    solveRate: 0,
    totalScore: 0
  };

  const getAchievementIcon = (icon) => {
    const icons = {
      trophy: Trophy,
      target: Target,
      shield: Shield,
      star: Award,
      clock: Clock
    };
    return icons[icon] || Trophy;
  };

  return (
    <div className="min-h-screen bg-gradient-detective">
      {/* Header */}
      <header className="border-b border-primary/20 bg-card/50 backdrop-blur-lg sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => navigate('/')}
              variant="ghost"
              className="hover:bg-primary/10"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-serif font-bold text-gradient-crimson">
                Detective Profile
              </h1>
              <p className="text-sm text-muted-foreground">Manage your identity and preferences</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Sidebar - Profile Card */}
          <div className="lg:col-span-1">
            <Card className="bg-card/80 border-primary/20 p-6 space-y-6">
              {/* Avatar Section */}
              <div className="flex flex-col items-center space-y-4">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-full border-4 border-primary shadow-glow bg-gradient-crimson flex items-center justify-center">
                    <span className="text-5xl text-white font-bold">
                      {(user?.displayName || user?.username || 'D')[0].toUpperCase()}
                    </span>
                  </div>
                  <Button
                    size="icon"
                    variant="outline"
                    className="absolute bottom-0 right-0 rounded-full bg-card border-primary hover:bg-primary/10"
                    onClick={() => showError('Coming Soon', 'Avatar upload will be available soon')}
                  >
                    <Camera className="w-4 h-4" />
                  </Button>
                </div>

                <div className="text-center space-y-1">
                  <h2 className="text-2xl font-serif font-bold text-foreground">
                    {user?.displayName || user?.username}
                  </h2>
                  <Badge className="bg-primary text-white">
                    Detective
                  </Badge>
                </div>
              </div>

              <Separator className="bg-primary/20" />

              {/* Stats */}
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-primary" />
                    <span className="text-sm text-muted-foreground">Cases Solved</span>
                  </div>
                  <span className="text-lg font-bold text-foreground">{stats.casesSolved}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    <span className="text-sm text-muted-foreground">Solve Rate</span>
                  </div>
                  <span className="text-lg font-bold text-foreground">{stats.solveRate.toFixed(1)}%</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span className="text-sm text-muted-foreground">Location</span>
                  </div>
                  <span className="text-sm text-foreground">{formData.location || 'Unknown'}</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              <Button
                onClick={() => setActiveTab('profile')}
                variant={activeTab === 'profile' ? 'default' : 'ghost'}
                className={activeTab === 'profile' ? 'bg-primary text-white' : ''}
              >
                <User className="w-4 h-4 mr-2" />
                Profile Info
              </Button>
              <Button
                onClick={() => setActiveTab('achievements')}
                variant={activeTab === 'achievements' ? 'default' : 'ghost'}
                className={activeTab === 'achievements' ? 'bg-primary text-white' : ''}
              >
                <Award className="w-4 h-4 mr-2" />
                Achievements
              </Button>
              <Button
                onClick={() => setActiveTab('settings')}
                variant={activeTab === 'settings' ? 'default' : 'ghost'}
                className={activeTab === 'settings' ? 'bg-primary text-white' : ''}
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>

            {/* Profile Info Tab */}
            {activeTab === 'profile' && (
              <Card className="bg-card/80 border-primary/20 p-6 space-y-6">
                <h3 className="text-lg font-serif font-bold text-foreground">Personal Information</h3>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Display Name</label>
                    <Input
                      name="displayName"
                      value={formData.displayName}
                      onChange={handleChange}
                      placeholder="Enter your detective name"
                      className="bg-background border-primary/30"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Gender</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full px-3 py-2 bg-background border border-primary/30 rounded-lg text-foreground focus:border-primary focus:outline-none"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="non-binary">Non-binary</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Location</label>
                    <Input
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="City, Country"
                      className="bg-background border-primary/30"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Bio</label>
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      placeholder="Tell us about your detective career..."
                      className="w-full px-3 py-2 bg-background border border-primary/30 rounded-lg text-foreground focus:border-primary focus:outline-none min-h-[100px]"
                    />
                  </div>
                </div>

                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full bg-gradient-crimson text-white"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </Card>
            )}

            {/* Achievements Tab */}
            {activeTab === 'achievements' && (
              <Card className="bg-card/80 border-primary/20 p-6">
                <h3 className="text-lg font-serif font-bold text-foreground mb-4">Your Achievements</h3>

                <div className="grid md:grid-cols-2 gap-4">
                  {achievements.map((achievement, index) => {
                    const Icon = getAchievementIcon(achievement.icon);
                    return (
                      <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-4 rounded-lg border transition-all ${achievement.unlocked
                            ? 'bg-primary/10 border-primary shadow-glow'
                            : 'bg-secondary/30 border-border opacity-50'
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${achievement.unlocked ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                            }`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-foreground mb-1">{achievement.title}</h4>
                            <p className="text-sm text-muted-foreground">{achievement.description}</p>
                            {achievement.unlocked && (
                              <Badge className="mt-2 bg-primary text-white text-xs">Unlocked</Badge>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <Card className="bg-card/80 border-primary/20 p-6 space-y-6">
                <h3 className="text-lg font-serif font-bold text-foreground">Preferences</h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-primary/5">
                    <div className="space-y-0.5">
                      <label className="font-medium text-foreground">Theme Preference</label>
                      <p className="text-sm text-muted-foreground">Choose your preferred theme</p>
                    </div>
                    <select
                      name="theme"
                      value={formData.theme}
                      onChange={handleChange}
                      className="px-3 py-2 bg-background border border-primary/30 rounded-lg text-foreground focus:border-primary focus:outline-none"
                    >
                      <option value="dark">Dark</option>
                      <option value="light">Light</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg bg-primary/5">
                    <div className="space-y-0.5">
                      <label className="font-medium text-foreground">Notifications</label>
                      <p className="text-sm text-muted-foreground">Receive case updates and alerts</p>
                    </div>
                    <input
                      type="checkbox"
                      name="notifications"
                      checked={formData.notifications}
                      onChange={(e) => setFormData(prev => ({ ...prev, notifications: e.target.checked }))}
                      className="w-5 h-5 rounded border-primary/30 text-primary focus:ring-primary"
                    />
                  </div>
                </div>

                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full bg-gradient-crimson text-white"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Settings
                    </>
                  )}
                </Button>

                <Separator className="bg-primary/20" />

                <div>
                  <h3 className="text-lg font-serif font-bold text-foreground mb-2">Account</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Email: {user?.email}
                  </p>
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    className="w-full border-primary/50 text-primary hover:bg-primary/10"
                  >
                    Logout
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;