const Progress = require("../models/progress.model");
const Case = require("../models/case.model");
const Evidence = require("../models/evidence.model");
const Witness = require("../models/witness.model");
const Breakthrough = require("../models/breakthrough.model");
const Transcript = require("../models/transcript.model");
const Solution = require("../models/solution.model");

// Start a new case
exports.startCase = async (req, res) => {
  try {
    const { caseId } = req.body;
    const userId = req.userId || req.body.userId; 

    if (!userId || !caseId) {
      return res.status(400).json({ 
        success: false, 
        error: "Missing userId or caseId" 
      });
    }

    const caseData = await Case.findById(caseId);
    if (!caseData) {
      return res.status(404).json({ 
        success: false, 
        error: "Case not found" 
      });
    }

    // Check for existing active case
    const existing = await Progress.findOne({
      caseId,
      userId,
      status: "active",
    });

    if (existing) {
      return res.status(200).json({ 
        success: true, 
        message: "Resuming existing case",
        progress: existing 
      });
    }

    // Create new progress
    const progress = await Progress.create({
      userId,
      caseId,
      currentLevel: 1,
      maxLevel: caseData.totalLevels || 5,
      discoveries: [],
      evidenceConnections: [],
      witnessesInterrogated: [],
      breakthroughs: [],
      hintsUsed: [],
      partnerActions: [],
      transcripts: [],
      notes: [],
      score: 1000,
      baseScore: 1000,
      penalties: [],
      status: "active",
      startTs: new Date(),
    });

    // Update case stats
    await Case.findByIdAndUpdate(caseId, {
      $inc: { timesPlayed: 1 }
    });

    res.status(201).json({ 
      success: true, 
      message: "Case started successfully",
      progress 
    });
  } catch (err) {
    console.error("Error starting case:", err);
    res.status(500).json({ 
      success: false, 
      error: "Internal Server Error",
      details: err.message 
    });
  }
};

// Get progress details
exports.getProgress = async (req, res) => {
  try {
    const { progressId } = req.params;

    const progress = await Progress.findById(progressId)
      .populate("partnerActions")
      .populate("transcripts");

    if (!progress) {
      return res.status(404).json({ 
        success: false, 
        error: "Progress not found" 
      });
    }

    res.json({ success: true, progress });
  } catch (err) {
    console.error("Error fetching progress:", err);
    res.status(500).json({ 
      success: false, 
      error: "Internal Server Error",
      details: err.message 
    });
  }
};

// Get available actions for player
exports.getAvailableActions = async (req, res) => {
  try {
    const { progressId } = req.params;

    const progress = await Progress.findById(progressId);
    if (!progress) {
      return res.status(404).json({ 
        success: false, 
        error: "Progress not found" 
      });
    }

    // Get available witnesses
    const interrogatedIds = progress.witnessesInterrogated.map(w => w.witnessId);
    const availableWitnesses = await Witness.find({
      caseId: progress.caseId,
      requiredLevel: { $lte: progress.currentLevel },
      $or: [
        { initialAvailability: true },
        { requiresBreakthrough: { $in: progress.breakthroughs.map(b => b.breakthroughId) } }
      ]
    }).select('id name role suspicionLevel requiredLevel');

    const witnesses = availableWitnesses.map(w => ({
      ...w.toObject(),
      interrogated: interrogatedIds.includes(w.id),
      available: !interrogatedIds.includes(w.id)
    }));

    // Get available evidence
    const discoveredIds = progress.discoveries.map(d => d.evidenceId);
    const availableEvidence = await Evidence.find({
      caseId: progress.caseId,
      requiredLevel: { $lte: progress.currentLevel },
      $or: [
        { requiresBreakthrough: null },
        { requiresBreakthrough: { $in: progress.breakthroughs.map(b => b.breakthroughId) } }
      ]
    }).select('id title type significance requiredLevel location');

    const evidence = availableEvidence.map(e => ({
      ...e.toObject(),
      discovered: discoveredIds.includes(e.id),
      available: !discoveredIds.includes(e.id)
    }));

    // Check if can submit solution
    const canSubmitSolution = progress.currentLevel >= progress.maxLevel && !progress.solutionSubmitted;

    res.json({
      success: true,
      availableActions: {
        witnesses,
        evidence,
        currentLevel: progress.currentLevel,
        maxLevel: progress.maxLevel,
        canSubmitSolution,
        nextBreakthrough: progress.currentLevel < progress.maxLevel 
          ? await Breakthrough.findOne({ 
              caseId: progress.caseId, 
              level: progress.currentLevel 
            }).select('title description requiredEvidence requiredWitnesses')
          : null
      }
    });
  } catch (err) {
    console.error("Error getting available actions:", err);
    res.status(500).json({ 
      success: false, 
      error: "Internal Server Error",
      details: err.message 
    });
  }
};

// Check breakthroughs (auto-triggered after discoveries/interrogations)
exports.checkBreakthroughs = async (req, res) => {
  try {
    const { progressId } = req.params;

    const progress = await Progress.findById(progressId);
    if (!progress) {
      return res.status(404).json({ 
        success: false, 
        error: "Progress not found" 
      });
    }

    // Get current level breakthrough
    const breakthrough = await Breakthrough.findOne({
      caseId: progress.caseId,
      level: progress.currentLevel,
    });

    if (!breakthrough) {
      return res.json({
        success: false,
        message: "No breakthrough available for current level",
        currentLevel: progress.currentLevel,
      });
    }

    // Check if already achieved
    if (progress.breakthroughs.some(b => b.breakthroughId === breakthrough.id)) {
      return res.json({
        success: false,
        message: "Breakthrough already achieved",
      });
    }

    // Check evidence requirements
    const discoveredIds = progress.discoveries.map(d => d.evidenceId);
    const missingEvidence = breakthrough.requiredEvidence.filter(
      eid => !discoveredIds.includes(eid)
    );

    // Check witness requirements
    const interrogatedIds = progress.witnessesInterrogated.map(w => w.witnessId);
    const missingWitnesses = breakthrough.requiredWitnesses.filter(
      wid => !interrogatedIds.includes(wid)
    );

    // Check if requirements met
    const requirementsMet = missingEvidence.length === 0 && missingWitnesses.length === 0;

    if (requirementsMet) {
      // Award breakthrough
      progress.breakthroughs.push({
        breakthroughId: breakthrough.id,
        level: breakthrough.level,
        title: breakthrough.title,
        achievedAt: new Date(),
      });

      // Advance level if specified
      if (breakthrough.unlocks?.level) {
        progress.currentLevel = breakthrough.unlocks.level;
      }

      progress.completedLevels.push(breakthrough.level);
      await progress.save();

      return res.json({
        success: true,
        message: `Breakthrough achieved: ${breakthrough.title}`,
        breakthrough: {
          id: breakthrough.id,
          title: breakthrough.title,
          description: breakthrough.description,
          revealMessage: breakthrough.revealMessage,
          level: breakthrough.level,
          unlocks: breakthrough.unlocks,
        },
        nextLevel: progress.currentLevel,
      });
    } else {
      return res.json({
        success: false,
        message: "Breakthrough requirements not yet met",
        missing: {
          evidence: missingEvidence,
          witnesses: missingWitnesses,
        },
        progress: {
          evidenceFound: discoveredIds.length,
          evidenceRequired: breakthrough.requiredEvidence.length,
          witnessesInterrogated: interrogatedIds.length,
          witnessesRequired: breakthrough.requiredWitnesses.length,
        }
      });
    }
  } catch (err) {
    console.error("Breakthrough check error:", err);
    res.status(500).json({ 
      success: false, 
      error: "Internal Server Error",
      details: err.message 
    });
  }
};

// Submit solution
exports.submitSolution = async (req, res) => {
  try {
    const { progressId } = req.params;
    const { culpritId, motive, evidence, theory } = req.body;

    if (!culpritId || !evidence || evidence.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: culpritId and evidence are required"
      });
    }

    const progress = await Progress.findById(progressId);
    if (!progress) {
      return res.status(404).json({ 
        success: false, 
        error: "Progress not found" 
      });
    }

    if (progress.solutionSubmitted) {
      return res.status(400).json({
        success: false,
        error: "Solution already submitted for this case"
      });
    }

    // Get correct solution
    const solution = await Solution.findOne({ caseId: progress.caseId });
    if (!solution) {
      return res.status(500).json({
        success: false,
        error: "Solution data not found for this case"
      });
    }

    // Check if solution is correct
    const correctCulprit = solution.culpritId === culpritId;
    const evidenceMatches = solution.requiredEvidence.filter(e => 
      evidence.includes(e)
    );
    const hasMinimumEvidence = evidenceMatches.length >= solution.minEvidenceForPartialCredit;

    const isCorrect = correctCulprit && hasMinimumEvidence;

    // Calculate final score
    let finalScore = progress.score;
    if (isCorrect) {
      // Bonus for having all required evidence
      if (evidenceMatches.length === solution.requiredEvidence.length) {
        finalScore += 200;
      }
      // Time bonus (if solved quickly)
      const timeElapsed = Date.now() - progress.startTs;
      const hoursElapsed = timeElapsed / (1000 * 60 * 60);
      if (hoursElapsed < 2) {
        finalScore += 150;
      }
    } else {
      // Penalty for wrong solution
      finalScore -= 200;
    }

    // Update progress
    progress.solutionSubmitted = true;
    progress.solutionCorrect = isCorrect;
    progress.submittedSolution = {
      culpritId,
      motive,
      evidence,
      theory,
      submittedAt: new Date(),
    };
    progress.status = "completed";
    progress.endTs = new Date();
    progress.score = Math.max(0, finalScore);

    await progress.save();

    // Update case statistics
    if (isCorrect) {
      const timeSpent = (progress.endTs - progress.startTs) / 1000; // seconds
      await Case.findByIdAndUpdate(progress.caseId, {
        $inc: { 
          solveRate: 1 
        },
        $set: {
          averageSolveTime: timeSpent // You'd want to calculate proper average
        }
      });
    }

    res.json({
      success: true,
      correct: isCorrect,
      score: progress.score,
      feedback: isCorrect ? solution.successMessage : solution.failureHint,
      details: {
        correctCulprit,
        evidenceMatches: evidenceMatches.length,
        evidenceRequired: solution.requiredEvidence.length,
        timeElapsed: progress.endTs - progress.startTs,
      },
      solution: isCorrect ? {
        fullExplanation: solution.fullExplanation,
        culprit: solution.culpritId,
        motive: solution.motive,
        method: solution.method,
      } : null
    });
  } catch (err) {
    console.error("Error submitting solution:", err);
    res.status(500).json({ 
      success: false, 
      error: "Internal Server Error",
      details: err.message 
    });
  }
};

// Get analytics
exports.getAnalytics = async (req, res) => {
  try {
    const { progressId } = req.params;

    const progress = await Progress.findById(progressId)
      .populate("transcripts");

    if (!progress) {
      return res.status(404).json({ 
        success: false, 
        error: "Progress not found" 
      });
    }

    const transcripts = await Transcript.find({ progressId });

    const analytics = {
      timeSpent: progress.endTs 
        ? progress.endTs - progress.startTs 
        : Date.now() - progress.startTs,
      timeSpentFormatted: formatDuration(
        progress.endTs 
          ? progress.endTs - progress.startTs 
          : Date.now() - progress.startTs
      ),
      evidenceFound: progress.discoveries.length,
      witnessesInterrogated: progress.witnessesInterrogated.length,
      questionsAsked: transcripts.reduce((sum, t) => 
        sum + t.messages.filter(m => m.from === 'user').length, 0
      ),
      hintsUsed: progress.hintsUsed.length,
      hintCost: progress.hintsUsed.reduce((sum, h) => sum + h.cost, 0),
      partnerDiscoveries: progress.discoveries.filter(
        d => d.discoveredBy === 'partner'
      ).length,
      breakthroughsAchieved: progress.breakthroughs.length,
      currentLevel: progress.currentLevel,
      maxLevel: progress.maxLevel,
      score: progress.score,
      penalties: progress.penalties,
      status: progress.status,
      efficiency: calculateEfficiency(progress),
    };

    res.json({ success: true, analytics });
  } catch (err) {
    console.error("Error getting analytics:", err);
    res.status(500).json({ 
      success: false, 
      error: "Internal Server Error",
      details: err.message 
    });
  }
};

// Add note
exports.addNote = async (req, res) => {
  try {
    const { progressId } = req.params;
    const { text, relatedEvidence, relatedWitnesses, isPinned } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        error: "Note text is required"
      });
    }

    const progress = await Progress.findById(progressId);
    if (!progress) {
      return res.status(404).json({ 
        success: false, 
        error: "Progress not found" 
      });
    }

    progress.notes.push({
      text: text.trim(),
      relatedEvidence: relatedEvidence || [],
      relatedWitnesses: relatedWitnesses || [],
      isPinned: isPinned || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await progress.save();

    res.json({
      success: true,
      message: "Note added successfully",
      note: progress.notes[progress.notes.length - 1]
    });
  } catch (err) {
    console.error("Error adding note:", err);
    res.status(500).json({ 
      success: false, 
      error: "Internal Server Error",
      details: err.message 
    });
  }
};

// Update note
exports.updateNote = async (req, res) => {
  try {
    const { progressId, noteId } = req.params;
    const { text, relatedEvidence, relatedWitnesses, isPinned } = req.body;

    const progress = await Progress.findById(progressId);
    if (!progress) {
      return res.status(404).json({ 
        success: false, 
        error: "Progress not found" 
      });
    }

    const note = progress.notes.id(noteId);
    if (!note) {
      return res.status(404).json({
        success: false,
        error: "Note not found"
      });
    }

    if (text) note.text = text.trim();
    if (relatedEvidence) note.relatedEvidence = relatedEvidence;
    if (relatedWitnesses) note.relatedWitnesses = relatedWitnesses;
    if (isPinned !== undefined) note.isPinned = isPinned;
    note.updatedAt = new Date();

    await progress.save();

    res.json({
      success: true,
      message: "Note updated successfully",
      note
    });
  } catch (err) {
    console.error("Error updating note:", err);
    res.status(500).json({ 
      success: false, 
      error: "Internal Server Error",
      details: err.message 
    });
  }
};

// Delete note
exports.deleteNote = async (req, res) => {
  try {
    const { progressId, noteId } = req.params;

    const progress = await Progress.findById(progressId);
    if (!progress) {
      return res.status(404).json({ 
        success: false, 
        error: "Progress not found" 
      });
    }

    progress.notes.pull(noteId);
    await progress.save();

    res.json({
      success: true,
      message: "Note deleted successfully"
    });
  } catch (err) {
    console.error("Error deleting note:", err);
    res.status(500).json({ 
      success: false, 
      error: "Internal Server Error",
      details: err.message 
    });
  }
};

// Helper functions
function calculateEfficiency(progress) {
  let score = 100;
  
  // Deduct for hints
  score -= progress.hintsUsed.length * 5;
  
  // Deduct for partner discoveries
  const partnerDiscoveries = progress.discoveries.filter(
    d => d.discoveredBy === 'partner'
  ).length;
  score -= partnerDiscoveries * 3;
  
  // Bonus for speed
  if (progress.endTs) {
    const hours = (progress.endTs - progress.startTs) / (1000 * 60 * 60);
    if (hours < 1) score += 20;
    else if (hours < 2) score += 10;
  }
  
  return Math.max(0, Math.min(100, score));
}

function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}

module.exports = exports;