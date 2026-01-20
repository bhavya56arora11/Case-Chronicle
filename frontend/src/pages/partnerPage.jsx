import React, { useState, useEffect } from 'react';
import { Clock, Lightbulb, Search, AlertCircle, TrendingDown, History } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { partnerService } from '../services/partnerService';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

const PartnerPage = () => {
  const { currentProgress, refreshProgress } = useGame();
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState(null);
  const [error, setError] = useState(null);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [nextHintCost, setNextHintCost] = useState(10);

  // Calculate cooldown on mount and when hints change
  useEffect(() => {
    if (!currentProgress?.hintsUsed?.length) {
      setCooldownRemaining(0);
      return;
    }

    const lastHint = currentProgress.hintsUsed[currentProgress.hintsUsed.length - 1];
    const cooldownMs = 5 * 60 * 1000; // 5 minutes
    const timeSinceLastHint = Date.now() - new Date(lastHint.ts).getTime();
    const remaining = Math.max(0, cooldownMs - timeSinceLastHint);

    setCooldownRemaining(Math.ceil(remaining / 1000));

    if (remaining > 0) {
      const interval = setInterval(() => {
        setCooldownRemaining(prev => {
          const newValue = prev - 1;
          if (newValue <= 0) {
            clearInterval(interval);
            return 0;
          }
          return newValue;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [currentProgress?.hintsUsed]);

  // Calculate next hint cost
  useEffect(() => {
    if (currentProgress) {
      const baseHintCost = 10;
      const cost = baseHintCost + (currentProgress.hintsUsed.length * 5);
      setNextHintCost(cost);
    }
  }, [currentProgress?.hintsUsed?.length]);

  const handleGetHint = async () => {
    if (!currentProgress?._id) return;
    
    setLoading(true);
    setError(null);
    setHint(null);

    try {
      const response = await partnerService.getHint(currentProgress._id);
      setHint(response.hint);
      setNextHintCost(response.nextHintCost);
      await refreshProgress();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get hint');
      if (err.response?.data?.cooldownRemaining) {
        setCooldownRemaining(err.response.data.cooldownRemaining);
      }
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const canGetHint = cooldownRemaining === 0 && !loading;

  // Group partner actions by type
  const partnerDiscoveries = currentProgress?.discoveries?.filter(d => d.discoveredBy === 'partner') || [];
  const hintHistory = currentProgress?.hintsUsed || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2"
        >
          <h1 className="text-4xl font-bold text-amber-400 tracking-wide">
            Detective Partner
          </h1>
          <p className="text-slate-300">
            Your experienced partner can provide hints and assist with discoveries
          </p>
        </motion.div>

        {/* Stats Overview */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <Card className="bg-slate-800/50 border-slate-700 p-4">
            <div className="flex items-center gap-3">
              <Lightbulb className="w-8 h-8 text-yellow-400" />
              <div>
                <div className="text-2xl font-bold">{hintHistory.length}</div>
                <div className="text-sm text-slate-400">Hints Used</div>
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-4">
            <div className="flex items-center gap-3">
              <Search className="w-8 h-8 text-blue-400" />
              <div>
                <div className="text-2xl font-bold">{partnerDiscoveries.length}</div>
                <div className="text-sm text-slate-400">Partner Discoveries</div>
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-4">
            <div className="flex items-center gap-3">
              <TrendingDown className="w-8 h-8 text-red-400" />
              <div>
                <div className="text-2xl font-bold">
                  {currentProgress?.penalties?.reduce((sum, p) => sum + p.amount, 0) || 0}
                </div>
                <div className="text-sm text-slate-400">Total Penalty Points</div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Get Hint Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-gradient-to-br from-amber-900/30 to-slate-800/50 border-amber-700/50 p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Lightbulb className="w-10 h-10 text-amber-400" />
                  <div>
                    <h2 className="text-2xl font-bold">Request Hint</h2>
                    <p className="text-slate-300 text-sm">Get guidance from your partner</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-lg px-4 py-2">
                  Cost: {nextHintCost} points
                </Badge>
              </div>

              {cooldownRemaining > 0 && (
                <div className="flex items-center gap-2 text-amber-300 bg-amber-900/20 p-3 rounded-lg">
                  <Clock className="w-5 h-5" />
                  <span>Partner analyzing... {formatTime(cooldownRemaining)} remaining</span>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 text-red-300 bg-red-900/20 p-3 rounded-lg">
                  <AlertCircle className="w-5 h-5" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                onClick={handleGetHint}
                disabled={!canGetHint}
                className="w-full py-6 text-lg"
              >
                {loading ? 'Consulting Partner...' : canGetHint ? 'Get Hint' : 'Partner Unavailable'}
              </Button>

              <AnimatePresence>
                {hint && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-4"
                  >
                    <div className="flex items-start gap-3">
                      <Lightbulb className="w-6 h-6 text-amber-400 flex-shrink-0 mt-1" />
                      <div className="space-y-2">
                        <div className="font-semibold text-amber-300">Partner's Insight:</div>
                        <p className="text-slate-200 leading-relaxed">{hint}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Card>
        </motion.div>

        {/* Hint History */}
        {hintHistory.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-slate-800/50 border-slate-700 p-6">
              <div className="flex items-center gap-3 mb-4">
                <History className="w-6 h-6 text-amber-400" />
                <h2 className="text-xl font-bold">Hint History</h2>
              </div>
              <div className="space-y-3">
                {hintHistory.slice().reverse().map((hint, index) => (
                  <motion.div
                    key={hint.hintId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-slate-900/50 rounded-lg p-4 border border-slate-700"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-400">
                        {new Date(hint.ts).toLocaleString()}
                      </span>
                      <Badge variant="outline" className="text-red-300 border-red-500/50">
                        -{hint.cost} points
                      </Badge>
                    </div>
                    <div className="text-slate-300 text-sm">{hint.context}</div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Partner Discoveries */}
        {partnerDiscoveries.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-slate-800/50 border-slate-700 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Search className="w-6 h-6 text-blue-400" />
                <h2 className="text-xl font-bold">Partner Discoveries</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {partnerDiscoveries.map((discovery, index) => (
                  <motion.div
                    key={discovery.evidenceId}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-slate-900/50 rounded-lg p-4 border border-slate-700"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="font-semibold text-blue-300">
                          Evidence #{discovery.evidenceId}
                        </div>
                        <div className="text-xs text-slate-400">
                          {new Date(discovery.discoveredAt).toLocaleString()}
                        </div>
                        {discovery.location && (
                          <div className="text-sm text-slate-300">📍 {discovery.location}</div>
                        )}
                      </div>
                      <Badge variant="outline" className="text-red-300 border-red-500/50">
                        -15 pts
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Info Box */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-slate-800/30 border border-slate-700 rounded-lg p-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-slate-400 space-y-1">
              <p><strong className="text-slate-300">About Partner Assistance:</strong></p>
              <p>• Hints cost increasing points (base 10, +5 per hint used)</p>
              <p>• 5-minute cooldown between hints</p>
              <p>• Partner discoveries cost 15 points each</p>
              <p>• All assistance reduces your final score</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PartnerPage;