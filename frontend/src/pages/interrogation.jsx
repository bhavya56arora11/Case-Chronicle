import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import {
  ChevronLeft,
  User,
  Clock,
  AlertCircle,
  CheckCircle,
  Loader2,
  Shield,
  Lock,
  Volume2,
  VolumeX,
  FileText
} from "lucide-react";
import { useGame } from "../context/GameContext";
import { interrogationService } from "../services/interrogationService";
import { progressService } from "../services/progressService";
import { formatTime } from "../utils/formatters";

// Import new components
import AnimatedPortrait from "../components/AnimatedPortrait";
import VoiceInput from "../components/VoiceInput";
import SubtitleDisplay from "../components/SubtitleDisplay";
import WitnessDossier from "../components/WitnessDossier";

// Portrait images mapping
const PORTRAIT_IMAGES = {
  henry_wheatley: "/src/assets/portraits/henry_wheatley.png",
  dr_adams: "/src/assets/portraits/dr_adams.png",
  police_inspector: "/src/assets/portraits/inspector_pearce.png",
  mrs_ives: "/src/assets/portraits/mrs_ives.png",
  thomas_relative: "/src/assets/portraits/william_thomas.png",
  kate_webster: "/src/assets/portraits/kate_webster_calm.png",
  john_church: "/src/assets/portraits/john_church.png",
  pawn_broker: "/src/assets/portraits/isaac_cohen.png",
};

// Kate Webster has multiple emotional portraits
const KATE_PORTRAITS = {
  calm: "/src/assets/portraits/kate_webster_calm.png",
  defensive: "/src/assets/portraits/kate_webster_calm.png",
  nervous: "/src/assets/portraits/kate_webster_nervous.png",
  aggressive: "/src/assets/portraits/kate_webster_aggressive.png",
  desperate: "/src/assets/portraits/kate_webster_desperate.png",
};

const Interrogation = () => {
  const navigate = useNavigate();
  const { progress, currentCase } = useGame();

  // Witness state
  const [witnesses, setWitnesses] = useState([]);
  const [selectedWitness, setSelectedWitness] = useState(null);
  const [transcript, setTranscript] = useState(null);
  const [messages, setMessages] = useState([]);

  // UI state
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [startingInterrogation, setStartingInterrogation] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);

  // TTS state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentResponse, setCurrentResponse] = useState("");
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const speechSynthRef = useRef(null);

  // Get current emotional state from latest message
  const currentEmotionalState = messages.length > 0
    ? messages[messages.length - 1].metadata?.emotionalState || "calm"
    : "calm";

  // Get portrait URL based on witness and emotional state
  const getPortraitUrl = useCallback(() => {
    if (!selectedWitness) return null;

    // Kate Webster has emotional state portraits
    if (selectedWitness.id === "kate_webster") {
      return KATE_PORTRAITS[currentEmotionalState] || KATE_PORTRAITS.calm;
    }

    return PORTRAIT_IMAGES[selectedWitness.id] || null;
  }, [selectedWitness, currentEmotionalState]);

  // Load available witnesses
  useEffect(() => {
    const loadWitnesses = async () => {
      if (!progress?._id) {
        // Initialize default progress if needed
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
      }

      try {
        setLoading(true);
        const progressId = progress?._id || ('default_' + Date.now());
        const actionsData = await progressService.getAvailableActions(progressId);

        if (actionsData.success) {
          setWitnesses(actionsData.availableActions.witnesses || []);

          // Auto-select first available witness
          const firstAvailable = actionsData.availableActions.witnesses.find(w => w.available);
          if (firstAvailable && !selectedWitness) {
            setSelectedWitness(firstAvailable);
          }
        }
      } catch (error) {
        console.error('Error loading witnesses:', error);
      } finally {
        setLoading(false);
      }
    };

    loadWitnesses();
  }, [progress?._id]);

  // Start interrogation when witness selected
  useEffect(() => {
    if (!selectedWitness || !progress) return;

    const startInterrogation = async () => {
      try {
        setStartingInterrogation(true);
        setCurrentResponse("");

        const result = await interrogationService.startInterrogation(
          progress.caseId || 'martha_thomas_1879',
          selectedWitness.id,
          progress._id
        );

        if (result.success) {
          setTranscript(result);

          // Load existing messages if resuming
          if (result.existingMessages > 0) {
            const transcriptData = await interrogationService.getTranscript(result.transcriptId);
            if (transcriptData.success) {
              setMessages(transcriptData.transcript.messages || []);
            }
          } else {
            // Initial greeting
            const greeting = `Good day, Detective. I understand you have questions for me.`;
            setMessages([{
              from: 'witness',
              role: selectedWitness.name,
              text: greeting,
              ts: new Date(),
              metadata: { emotionalState: 'calm' }
            }]);
            setCurrentResponse(greeting);

            // Speak the greeting
            if (ttsEnabled) {
              speakText(greeting);
            }
          }
        }
      } catch (error) {
        console.error('Error starting interrogation:', error);
        alert('Failed to start interrogation. Please try again.');
      } finally {
        setStartingInterrogation(false);
      }
    };

    startInterrogation();
  }, [selectedWitness?.id, progress]);

  // Text-to-Speech function
  const speakText = useCallback((text) => {
    if (!ttsEnabled || !window.speechSynthesis) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;

    // Try to find a suitable voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    speechSynthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [ttsEnabled]);

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  // Handle sending message
  const handleSendMessage = useCallback(async (message) => {
    if (!message.trim() || !transcript || sending) return;

    setSending(true);
    stopSpeaking();

    // Add user message immediately
    const newUserMessage = {
      from: 'user',
      text: message,
      ts: new Date(),
    };
    setMessages(prev => [...prev, newUserMessage]);
    setCurrentResponse("");

    try {
      const result = await interrogationService.sendMessage(
        transcript.transcriptId,
        message,
        [] // TODO: Add presented evidence functionality
      );

      if (result.success) {
        // Add AI response
        const aiMessage = {
          from: 'witness',
          role: selectedWitness.name,
          text: result.reply,
          ts: new Date(),
          metadata: {
            emotionalState: result.emotionalState || 'calm'
          }
        };
        setMessages(prev => [...prev, aiMessage]);
        setCurrentResponse(result.reply);

        // Speak the response
        if (ttsEnabled) {
          speakText(result.reply);
        }
      } else {
        alert('Failed to get response. Please try again.');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Error sending message. Please try again.');
    } finally {
      setSending(false);
    }
  }, [transcript, sending, selectedWitness, ttsEnabled, speakText, stopSpeaking]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const getSuspicionColor = (level) => {
    switch (level) {
      case "none": return "text-green-500";
      case "low": return "text-green-500";
      case "medium": return "text-yellow-500";
      case "high": return "text-orange-500";
      case "prime_suspect": return "text-red-500";
      default: return "text-slate-400";
    }
  };

  const getSuspicionLabel = (level) => {
    switch (level) {
      case "none": return "No Suspicion";
      case "low": return "Low Suspicion";
      case "medium": return "Suspicious";
      case "high": return "Highly Suspicious";
      case "prime_suspect": return "Prime Suspect";
      default: return "Unknown";
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-amber-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading witnesses...</p>
        </div>
      </div>
    );
  }

  const portraitUrl = getPortraitUrl();

  return (
    <div className="h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-lg z-30">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/game">
                <Button variant="ghost" size="icon" className="hover:bg-slate-800">
                  <ChevronLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-serif font-bold text-white">
                  Interrogation Room
                </h1>
                <p className="text-xs text-slate-400">
                  {currentCase?.title || "The Thames Horror"}
                </p>
              </div>
              <Badge className="bg-amber-500 text-slate-900">Active</Badge>
            </div>

            <div className="flex items-center gap-4">
              {/* TTS Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  if (ttsEnabled) stopSpeaking();
                  setTtsEnabled(!ttsEnabled);
                }}
                className={ttsEnabled ? "text-amber-500" : "text-slate-500"}
                title={ttsEnabled ? "Disable voice" : "Enable voice"}
              >
                {ttsEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </Button>

              <div className="flex items-center gap-2 text-sm">
                <Shield className="w-4 h-4 text-amber-500" />
                <span className="font-mono text-white">{progress?.score || 1000}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-slate-400" />
                <span className="font-mono text-slate-300">{formatTime(new Date())}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar - Witness Selection */}
        <div className={`
          ${sidebarCollapsed ? 'w-16' : 'w-72'} 
          border-r border-slate-800 flex flex-col bg-slate-900/80 backdrop-blur-sm z-20
          transition-all duration-300
        `}>
          {/* Sidebar Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="absolute top-1/2 -right-3 z-30 w-6 h-6 rounded-full bg-slate-800 border border-slate-700 hover:bg-slate-700"
          >
            <ChevronLeft className={`w-3 h-3 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
          </Button>

          {!sidebarCollapsed && (
            <>
              <div className="p-4 border-b border-slate-800">
                <h2 className="font-serif font-bold text-lg text-white mb-1">
                  Select Witness
                </h2>
                <p className="text-xs text-slate-400">
                  {witnesses.filter(w => w.available).length} available to question
                </p>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {witnesses.map((witness) => {
                  const isInterrogated = witness.interrogated;
                  const isLocked = !witness.available;
                  const isSelected = selectedWitness?.id === witness.id;

                  return (
                    <Card
                      key={witness.id}
                      className={`p-3 transition-all duration-200 ${isLocked
                        ? "opacity-50 cursor-not-allowed border-slate-800"
                        : "cursor-pointer hover:border-slate-700"
                        } ${isSelected
                          ? "border-amber-500 bg-amber-500/5 shadow-lg shadow-amber-500/10"
                          : "border-slate-800"
                        }`}
                      onClick={() => !isLocked && setSelectedWitness(witness)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-lg flex-shrink-0 relative overflow-hidden">
                          {PORTRAIT_IMAGES[witness.id] ? (
                            <img
                              src={PORTRAIT_IMAGES[witness.id]}
                              alt={witness.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-5 h-5 text-white" />
                          )}
                          {isInterrogated && (
                            <CheckCircle className="absolute -bottom-1 -right-1 w-4 h-4 text-green-500 bg-slate-900 rounded-full" />
                          )}
                          {isLocked && (
                            <Lock className="absolute -bottom-1 -right-1 w-4 h-4 text-slate-500 bg-slate-900 rounded-full" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="font-serif font-bold text-sm text-white truncate">
                            {witness.name}
                          </h3>
                          <p className="text-xs text-slate-400 truncate">{witness.role}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <AlertCircle className={`w-3 h-3 ${getSuspicionColor(witness.suspicionLevel)}`} />
                            <span className={`text-xs ${getSuspicionColor(witness.suspicionLevel)}`}>
                              {getSuspicionLabel(witness.suspicionLevel)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Main Portrait Area */}
        <div className="flex-1 flex flex-col relative">
          {selectedWitness && portraitUrl ? (
            <>
              {/* Full-screen Portrait */}
              <div className="flex-1 relative">
                {startingInterrogation ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
                    <div className="text-center">
                      <Loader2 className="w-12 h-12 text-amber-500 animate-spin mx-auto mb-4" />
                      <p className="text-slate-400">Starting interrogation...</p>
                    </div>
                  </div>
                ) : (
                  <AnimatedPortrait
                    portraitUrl={portraitUrl}
                    isSpeaking={isSpeaking}
                    emotionalState={currentEmotionalState}
                    witnessId={selectedWitness.id}
                  />
                )}

                {/* Witness Name Overlay */}
                <div className="absolute top-4 left-4 z-20 flex items-start gap-2">
                  <div className="bg-slate-900/80 backdrop-blur-sm px-4 py-2 rounded-lg border border-slate-700">
                    <h3 className="font-serif font-bold text-lg text-white">{selectedWitness.name}</h3>
                    <p className="text-xs text-slate-400">{selectedWitness.role}</p>
                  </div>
                  {/* Dossier Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDossierOpen(true)}
                    className="bg-slate-900/80 backdrop-blur-sm border-slate-700 text-amber-500 hover:bg-slate-800 hover:text-amber-400"
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    Dossier
                  </Button>
                </div>

                {/* Questions Asked Counter */}
                <div className="absolute top-4 right-20 z-20">
                  <div className="bg-slate-900/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-700">
                    <p className="text-xs text-slate-400">
                      Questions: <span className="text-white font-medium">{messages.filter(m => m.from === 'user').length}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Subtitle Display */}
              <div className="absolute bottom-32 left-0 right-0 z-20 px-4">
                {currentResponse && (
                  <SubtitleDisplay
                    text={currentResponse}
                    isPlaying={isSpeaking}
                    speed={60}
                    onComplete={() => { }}
                  />
                )}
              </div>

              {/* Voice Input Area */}
              <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-slate-950 via-slate-950/95 to-transparent pt-8">
                <div className="max-w-3xl mx-auto px-6 pb-6">
                  <VoiceInput
                    onSend={handleSendMessage}
                    disabled={sending || startingInterrogation}
                    placeholder={`Ask ${selectedWitness.name} a question...`}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <User className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                <p className="text-slate-400 text-lg mb-2">No Witness Selected</p>
                <p className="text-slate-500 text-sm">
                  Select a witness from the sidebar to begin interrogation
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Witness Dossier Modal */}
      <WitnessDossier
        witness={selectedWitness}
        portraitUrl={portraitUrl}
        isOpen={dossierOpen}
        onClose={() => setDossierOpen(false)}
      />
    </div>
  );
};

export default Interrogation;