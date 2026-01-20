import { createContext, useContext, useState, useEffect } from 'react';
import { progressService } from '../services/progressService';

const GameContext = createContext();

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
};

export const GameProvider = ({ children }) => {
  const [currentCase, setCurrentCase] = useState(null);
  const [progress, setProgress] = useState(null);
  const [discoveredEvidence, setDiscoveredEvidence] = useState([]);
  const [interrogatedWitnesses, setInterrogatedWitnesses] = useState([]);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [breakthroughs, setBreakthroughs] = useState([]);

  // Load progress from localStorage on mount
  useEffect(() => {
    const savedProgress = localStorage.getItem('gameProgress');
    if (savedProgress) {
      const parsed = JSON.parse(savedProgress);
      setProgress(parsed);
      setCurrentLevel(parsed.currentLevel || 1);
    }
  }, []);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    if (progress) {
      localStorage.setItem('gameProgress', JSON.stringify(progress));
    }
  }, [progress]);

  // Start a new case (calls API)
  const startCase = async (caseId) => {
    try {
      // Note: userId is automatically extracted from JWT token by backend auth middleware
      const response = await progressService.startCase(caseId);
      if (response.success) {
        const progressData = response.progress;
        setCurrentCase({ id: caseId });
        setProgress(progressData);
        setCurrentLevel(progressData.currentLevel || 1);
        setDiscoveredEvidence(progressData.discoveries || []);
        setInterrogatedWitnesses(progressData.witnessesInterrogated || []);
        setBreakthroughs(progressData.breakthroughs || []);
        return progressData;
      }
      throw new Error(response.error || 'Failed to start case');
    } catch (error) {
      console.error('Error starting case:', error);
      throw error;
    }
  };

  const startNewCase = (caseData, progressData) => {
    setCurrentCase(caseData);
    setProgress(progressData);
    setCurrentLevel(progressData.currentLevel || 1);
    setDiscoveredEvidence([]);
    setInterrogatedWitnesses([]);
    setBreakthroughs([]);
  };

  const updateProgress = (newProgress) => {
    setProgress(newProgress);
    setCurrentLevel(newProgress.currentLevel || currentLevel);
    setDiscoveredEvidence(newProgress.discoveries || []);
    setInterrogatedWitnesses(newProgress.witnessesInterrogated || []);
    setBreakthroughs(newProgress.breakthroughs || []);
  };

  const addBreakthrough = (breakthrough) => {
    setBreakthroughs((prev) => [...prev, breakthrough]);
  };

  const clearProgress = () => {
    setCurrentCase(null);
    setProgress(null);
    setDiscoveredEvidence([]);
    setInterrogatedWitnesses([]);
    setCurrentLevel(1);
    setBreakthroughs([]);
    localStorage.removeItem('gameProgress');
  };

  const value = {
    currentCase,
    progress,
    discoveredEvidence,
    interrogatedWitnesses,
    currentLevel,
    breakthroughs,
    startCase,
    startNewCase,
    updateProgress,
    addBreakthrough,
    clearProgress,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};