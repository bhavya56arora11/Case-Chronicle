import { Link, useNavigate } from "react-router-dom";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
  MessageSquare,
  FolderOpen,
  Users,
  ArrowRight,
  Clock,
  Target,
  Sparkles,
  ChevronLeft,
  Shield,
  Eye,
  Search,
  Lightbulb,
  CheckCircle,
  Loader2
} from "lucide-react";
import { useState, useEffect } from "react";
import { useGame } from "../context/GameContext";
import { progressService } from "../services/progressService";
import { formatDuration } from "../utils/formatters";
import { useToast } from "../hooks/useToast";

const InvestigationHub = () => {
  const navigate = useNavigate();
  const { progress, currentCase, updateProgress } = useGame();
  const { success, error: showError, info } = useToast();
  const [availableActions, setAvailableActions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);

  // Load case progress and available actions
  useEffect(() => {
    const loadData = async () => {
      if (!progress?._id) {
        // Initialize default case if no progress exists
        const defaultProgress = {
          _id: 'default_' + Date.now(),
          caseId: 'martha_thomas_1879',
          currentLevel: 1,
          maxLevel: 5,
          startTs: new Date(),
          discoveries: [],
          witnessesInterrogated: [],
          breakthroughs: [],
          score: 1000,
          hintsUsed: []
        };
        updateProgress(defaultProgress);
      }

      try {
        setLoading(true);

        const progressId = progress?._id || ('default_' + Date.now());
        const progressData = await progressService.getProgress(progressId);
        if (progressData.success) {
          updateProgress(progressData.progress);
        }

        const actionsData = await progressService.getAvailableActions(progressId);
        if (actionsData.success) {
          setAvailableActions(actionsData.availableActions);
        }
      } catch (error) {
        console.error('Error loading case data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [progress?._id]);

  // Update elapsed time every second
  useEffect(() => {
    if (!progress?.startTs) return;

    const updateTime = () => {
      const elapsed = Date.now() - new Date(progress.startTs).getTime();
      setTimeElapsed(elapsed);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [progress?.startTs]);

  // Check for breakthroughs
  const handleCheckBreakthroughs = async () => {
    if (!progress?._id) return;

    try {
      setChecking(true);
      const result = await progressService.checkBreakthroughs(progress._id);

      if (result.success) {
        updateProgress({
          ...progress,
          currentLevel: result.nextLevel,
          breakthroughs: [...(progress.breakthroughs || []), {
            breakthroughId: result.breakthrough.id,
            title: result.breakthrough.title,
            achievedAt: new Date()
          }]
        });

        success(
          '🎯 Breakthrough Achieved!',
          `${result.breakthrough.title}: ${result.breakthrough.revealMessage}`
        );

        const actionsData = await progressService.getAvailableActions(progress._id);
        if (actionsData.success) {
          setAvailableActions(actionsData.availableActions);
        }
      } else {
        const missing = result.missing;
        let details = [];
        if (missing.evidence?.length > 0) {
          details.push(`📋 ${missing.evidence.length} more evidence pieces`);
        }
        if (missing.witnesses?.length > 0) {
          details.push(`👤 ${missing.witnesses.length} more witnesses to interrogate`);
        }
        info(
          'Not Ready for Breakthrough',
          `Still need: ${details.join(', ')}`
        );
      }
    } catch (error) {
      console.error('Error checking breakthroughs:', error);
      showError('Error', 'Failed to check breakthroughs. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-amber-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading investigation...</p>
        </div>
      </div>
    );
  }

  const discoveredCount = progress?.discoveries?.length || 0;
  const interrogatedCount = progress?.witnessesInterrogated?.length || 0;
  const breakthroughCount = progress?.breakthroughs?.length || 0;
  const currentLevel = progress?.currentLevel || 1;
  const maxLevel = progress?.maxLevel || 5;
  const completionPercent = Math.round((currentLevel / maxLevel) * 100);

  const availableWitnesses = availableActions?.witnesses?.filter(w => w.available) || [];
  const totalWitnesses = availableActions?.witnesses?.length || 0;
  const availableEvidence = availableActions?.evidence?.filter(e => e.available) || [];
  const totalEvidence = availableActions?.evidence?.length || 0;

  const sections = [
    {
      title: "Interrogations",
      description: "Question AI-powered witnesses with dynamic responses",
      icon: MessageSquare,
      path: "/interrogation",
      color: "from-amber-500/20 to-orange-500/5",
      iconColor: "text-amber-500",
      status: `${availableWitnesses.length} witnesses available`,
      count: interrogatedCount,
      total: totalWitnesses,
      gradient: "bg-gradient-to-br from-amber-500/10 to-transparent",
      disabled: availableWitnesses.length === 0
    },
    {
      title: "Evidence Room",
      description: "Examine forensic evidence and build connections",
      icon: FolderOpen,
      path: "/evidence",
      color: "from-blue-500/20 to-purple-500/5",
      iconColor: "text-blue-500",
      status: `${discoveredCount}/${totalEvidence} discovered`,
      count: discoveredCount,
      total: totalEvidence,
      gradient: "bg-gradient-to-br from-blue-500/10 to-transparent",
      disabled: false
    },
    {
      title: "Partner Assistance",
      description: "Get hints and let your AI partner help investigate",
      icon: Users,
      path: "/partner",
      color: "from-purple-500/20 to-pink-500/5",
      iconColor: "text-purple-500",
      status: `${progress?.hintsUsed?.length || 0} hints used`,
      gradient: "bg-gradient-to-br from-purple-500/10 to-transparent",
      disabled: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-lg sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/">
                <Button variant="ghost" size="icon" className="hover:bg-slate-800">
                  <ChevronLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-serif font-bold text-white">
                  {currentCase?.title || "The Thames Horror"}
                </h1>
                <div className="flex items-center gap-3 mt-1">
                  <Badge className="bg-amber-500 text-slate-900">
                    {currentCase?.date || "March 1879"}
                  </Badge>
                  <span className="text-xs text-slate-400">
                    {currentCase?.location || "Richmond-upon-Thames"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-sm">
                <Target className="w-4 h-4 text-blue-400" />
                <span className="text-slate-400">Level:</span>
                <span className="font-mono font-bold text-white">
                  {currentLevel}/{maxLevel}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span className="text-slate-400">Breakthroughs:</span>
                <span className="font-mono font-bold text-purple-400">
                  {breakthroughCount}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-slate-400" />
                <span className="font-mono text-white">
                  {formatDuration(timeElapsed)}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Shield className="w-4 h-4 text-amber-500" />
                <span className="font-mono font-bold text-amber-500">
                  {progress?.score || 1000}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12 animate-fade-in">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 to-transparent blur-3xl" />
              <Card className="relative border-slate-800 bg-slate-900/80 backdrop-blur-sm p-8">
                <div className="flex items-start justify-between mb-4">
                  <h2 className="text-3xl font-serif font-bold text-white">
                    Case Overview
                  </h2>

                  {availableActions?.canSubmitSolution ? (
                    <Button
                      onClick={() => navigate('/solution')}
                      className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Submit Solution
                    </Button>
                  ) : (
                    <Button
                      onClick={handleCheckBreakthroughs}
                      disabled={checking}
                      variant="outline"
                      className="border-amber-500/50 text-amber-500 hover:bg-amber-500/10"
                    >
                      {checking ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Target className="w-4 h-4 mr-2" />
                      )}
                      Check Breakthrough
                    </Button>
                  )}
                </div>

                <p className="text-slate-300 leading-relaxed max-w-3xl mb-6">
                  {currentCase?.description ||
                    "A bargeman discovers dismembered human remains in the Thames. The body has been deliberately mutilated to prevent identification. Your mission: identify the victim and find the killer."}
                </p>

                {availableActions?.nextBreakthrough && (
                  <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="w-5 h-5 text-yellow-500" />
                      <h3 className="font-semibold text-white">Current Objective</h3>
                    </div>
                    <p className="text-slate-300 text-sm mb-2">
                      {availableActions.nextBreakthrough.title}
                    </p>
                    <p className="text-slate-400 text-xs">
                      {availableActions.nextBreakthrough.description}
                    </p>
                  </div>
                )}
              </Card>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {sections.map((section, index) => {
              const Icon = section.icon;
              return (
                <div
                  key={section.path}
                  className={`group animate-fade-in ${section.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  style={{ animationDelay: `${index * 100}ms` }}
                  onClick={() => !section.disabled && navigate(section.path)}
                >
                  <Card className={`relative overflow-hidden border-slate-800 hover:border-slate-700 transition-all duration-300 ${!section.disabled && 'hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1'} ${section.gradient}`}>
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${section.color} flex items-center justify-center ${!section.disabled && 'group-hover:scale-110'} transition-transform duration-300`}>
                          <Icon className={`w-7 h-7 ${section.iconColor}`} />
                        </div>
                        {!section.disabled && (
                          <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-amber-500 group-hover:translate-x-1 transition-all duration-300" />
                        )}
                      </div>

                      <h3 className={`text-xl font-serif font-bold mb-2 text-white ${!section.disabled && 'group-hover:text-amber-500'} transition-colors`}>
                        {section.title}
                      </h3>
                      <p className="text-sm text-slate-400 mb-4 leading-relaxed">
                        {section.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="border-slate-700 text-slate-300">
                          {section.status}
                        </Badge>

                        {section.total && (
                          <div className="text-xs text-slate-500">
                            {section.count}/{section.total}
                          </div>
                        )}
                      </div>
                    </div>

                    {!section.disabled && (
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                    )}
                  </Card>
                </div>
              );
            })}
          </div>

          <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm p-6 animate-fade-in" style={{ animationDelay: '400ms' }}>
            <h3 className="text-lg font-serif font-bold mb-6 text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-amber-500" />
              Investigation Progress
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
              <div className="text-center">
                <div className="text-3xl font-mono font-bold text-amber-500 mb-1">
                  {discoveredCount}
                </div>
                <div className="text-xs text-slate-400">Evidence Found</div>
                <div className="text-xs text-slate-500 mt-1">
                  of {totalEvidence}
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-mono font-bold text-blue-400 mb-1">
                  {interrogatedCount}
                </div>
                <div className="text-xs text-slate-400">Witnesses</div>
                <div className="text-xs text-slate-500 mt-1">
                  of {totalWitnesses}
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-mono font-bold text-purple-400 mb-1">
                  {breakthroughCount}
                </div>
                <div className="text-xs text-slate-400">Breakthroughs</div>
                <div className="text-xs text-slate-500 mt-1">
                  of {maxLevel}
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-mono font-bold text-green-400 mb-1">
                  {progress?.score || 1000}
                </div>
                <div className="text-xs text-slate-400">Score</div>
                <div className="text-xs text-slate-500 mt-1">
                  Max 1000
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-mono font-bold text-amber-500 mb-1">
                  {completionPercent}%
                </div>
                <div className="text-xs text-slate-400">Completion</div>
                <div className="text-xs text-slate-500 mt-1">
                  Level {currentLevel}/{maxLevel}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-1000"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          </Card>

          {(progress?.discoveries?.length > 0 || progress?.breakthroughs?.length > 0) && (
            <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm p-6 mt-6 animate-fade-in" style={{ animationDelay: '500ms' }}>
              <h3 className="text-lg font-serif font-bold mb-4 text-white">Recent Activity</h3>
              <div className="space-y-3">
                {progress.breakthroughs?.slice(-3).reverse().map((breakthrough, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg border border-purple-500/30">
                    <Sparkles className="w-5 h-5 text-purple-400 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{breakthrough.title}</p>
                      <p className="text-xs text-slate-400">
                        {new Date(breakthrough.achievedAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}

                {progress.discoveries?.slice(-2).reverse().map((discovery, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg border border-amber-500/30">
                    <Search className="w-5 h-5 text-amber-400 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">Evidence discovered</p>
                      <p className="text-xs text-slate-400">
                        {discovery.discoveredBy === 'partner' ? '🤝 Found by partner' : '🔍 Found by you'} • {new Date(discovery.discoveredAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default InvestigationHub;