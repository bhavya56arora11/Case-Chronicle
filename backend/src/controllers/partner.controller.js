const PartnerAction = require("../models/partnerAction.model");
const Progress = require("../models/progress.model");
const Evidence = require("../models/evidence.model");
const Witness = require("../models/witness.model");
const Breakthrough = require("../models/breakthrough.model");
// const { generateContextualHint } = require("../services/openai.service");
// const { checkBreakthroughsInternal } = require("../utils/breakthroughHelper");

// Get hint (with cooldown and increasing cost)
exports.getHint = async (req, res) => {
  try {
    const { progressId } = req.params;

    const progress = await Progress.findById(progressId);
    if (!progress) {
      return res.status(404).json({ 
        success: false, 
        error: "Progress not found" 
      });
    }

    // Check cooldown (5 minutes)
    const cooldownMs = 5 * 60 * 1000;
    const lastHint = progress.hintsUsed[progress.hintsUsed.length - 1];
    
    if (lastHint) {
      const timeSinceLastHint = Date.now() - new Date(lastHint.ts).getTime();
      if (timeSinceLastHint < cooldownMs) {
        const remainingSeconds = Math.ceil((cooldownMs - timeSinceLastHint) / 1000);
        const minutes = Math.floor(remainingSeconds / 60);
        const seconds = remainingSeconds % 60;
        
        return res.status(429).json({
          success: false,
          error: `Partner needs time to analyze. Try again in ${minutes}m ${seconds}s`,
          cooldownRemaining: remainingSeconds,
        });
      }
    }

    // Calculate increasing hint cost
    const baseHintCost = 10;
    const hintCost = baseHintCost + (progress.hintsUsed.length * 5);

    // Build context for hint generation
    const discoveredEvidence = await Evidence.find({
      caseId: progress.caseId,
      id: { $in: progress.discoveries.map(d => d.evidenceId) }
    });

    const interrogatedWitnesses = await Witness.find({
      caseId: progress.caseId,
      id: { $in: progress.witnessesInterrogated.map(w => w.witnessId) }
    });

    const currentBreakthrough = await Breakthrough.findOne({
      caseId: progress.caseId,
      level: progress.currentLevel
    });

    const context = {
      currentLevel: progress.currentLevel,
      maxLevel: progress.maxLevel,
      discoveredEvidence: discoveredEvidence.map(e => ({
        id: e.id,
        title: e.title,
        significance: e.significance
      })),
      interrogatedWitnesses: interrogatedWitnesses.map(w => ({
        id: w.id,
        name: w.name,
        suspicionLevel: w.suspicionLevel
      })),
      breakthroughProgress: currentBreakthrough ? {
        title: currentBreakthrough.title,
        requiredEvidence: currentBreakthrough.requiredEvidence,
        requiredWitnesses: currentBreakthrough.requiredWitnesses,
        missingEvidence: currentBreakthrough.requiredEvidence.filter(
          eid => !progress.discoveries.some(d => d.evidenceId === eid)
        ),
        missingWitnesses: currentBreakthrough.requiredWitnesses.filter(
          wid => !progress.witnessesInterrogated.some(w => w.witnessId === wid)
        )
      } : null,
      timeElapsed: Date.now() - progress.startTs,
      hintsUsedSoFar: progress.hintsUsed.length,
    };

    // Generate contextual hint
    // const hintText = await generateContextualHint(progress.caseId, context);
    const hintText = "This is a placeholder hint based on your current progress."; // Placeholder

    // Create partner action
    const action = await PartnerAction.create({
      runId: progressId,
      actionType: "hint",
      text: hintText,
      meta: { cost: hintCost, context: 'breakthrough_progress' }
    });

    // Update progress
    progress.partnerActions.push(action._id);
    progress.hintsUsed.push({
      hintId: action._id,
      ts: new Date(),
      cost: hintCost,
      context: `Level ${progress.currentLevel} - ${currentBreakthrough?.title || 'General'}`,
    });
    
    // Apply score penalty
    progress.penalties.push({
      reason: "Partner hint used",
      amount: hintCost,
      ts: new Date(),
    });
    progress.score = Math.max(0, progress.score - hintCost);

    await progress.save();

    res.json({
      success: true,
      hint: hintText,
      cost: hintCost,
      nextHintCost: baseHintCost + ((progress.hintsUsed.length + 1) * 5),
      cooldownSeconds: cooldownMs / 1000,
      currentScore: progress.score,
    });
  } catch (err) {
    console.error("Hint Error:", err);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch hint",
      details: err.message 
    });
  }
};

exports.partnerDiscovery = async (req, res) => {
  try {
    const { progressId } = req.params;
    const { evidenceId } = req.body;

    if (!evidenceId) {
      return res.status(400).json({
        success: false,
        error: "evidenceId is required"
      });
    }

    const progress = await Progress.findById(progressId);
    if (!progress) {
      return res.status(404).json({ 
        success: false, 
        error: "Progress not found" 
      });
    }

    const evidence = await Evidence.findOne({
      id: evidenceId,
      caseId: progress.caseId,
    });

    if (!evidence) {
      return res.status(404).json({ 
        success: false, 
        error: "Evidence not found in this case" 
      });
    }

    const alreadyFound = progress.discoveries.some(
      d => d.evidenceId === evidenceId
    );

    if (alreadyFound) {
      return res.json({ 
        success: true,
        message: "Evidence already discovered",
        alreadyDiscovered: true 
      });
    }

    if (evidence.requiredLevel > progress.currentLevel) {
      return res.status(403).json({
        success: false,
        error: "Evidence not yet accessible at current level"
      });
    }

    const action = await PartnerAction.create({
      runId: progressId,
      actionType: "discovery",
      evidenceDiscovered: [{ evidenceId }],
      text: `Your partner discovered: ${evidence.title}`,
    });

    progress.partnerActions.push(action._id);
    progress.discoveries.push({
      evidenceId,
      discoveredAt: new Date(),
      discoveredBy: "partner",
      method: "partner",
      location: evidence.location,
    });

    const partnerCost = 15;
    progress.penalties.push({
      reason: "Partner discovery assistance",
      amount: partnerCost,
      ts: new Date(),
    });
    progress.score = Math.max(0, progress.score - partnerCost);

    await progress.save();

    // FIX: Use the helper function
    const breakthroughCheck = await checkBreakthroughsInternal(progress);

    res.json({
      success: true,
      message: "Partner discovery recorded",
      action,
      evidence: {
        id: evidence.id,
        title: evidence.title,
        type: evidence.type,
      },
      cost: partnerCost,
      currentScore: progress.score,
      breakthroughUnlocked: breakthroughCheck.unlocked || false,
      breakthrough: breakthroughCheck.breakthrough || null,
    });
  } catch (err) {
    console.error("Partner Discovery Error:", err);
    res.status(500).json({ 
      success: false, 
      error: "Error in partner discovery",
      details: err.message 
    });
  }
};

// Helper function
async function checkBreakthroughsInternal(progress) {
  const Breakthrough = require("../models/breakthrough.model");
  
  const breakthrough = await Breakthrough.findOne({
    caseId: progress.caseId,
    level: progress.currentLevel,
  });

  if (!breakthrough) return { unlocked: false };

  if (progress.breakthroughs.some(b => b.breakthroughId === breakthrough.id)) {
    return { unlocked: false };
  }

  const discoveredIds = progress.discoveries.map(d => d.evidenceId);
  const missingEvidence = breakthrough.requiredEvidence.filter(
    eid => !discoveredIds.includes(eid)
  );

  const interrogatedIds = progress.witnessesInterrogated.map(w => w.witnessId);
  const missingWitnesses = breakthrough.requiredWitnesses.filter(
    wid => !interrogatedIds.includes(wid)
  );

  const requirementsMet = missingEvidence.length === 0 && missingWitnesses.length === 0;

  if (requirementsMet) {
    progress.breakthroughs.push({
      breakthroughId: breakthrough.id,
      level: breakthrough.level,
      title: breakthrough.title,
      achievedAt: new Date(),
    });

    if (breakthrough.unlocks?.level) {
      progress.currentLevel = breakthrough.unlocks.level;
    }

    progress.completedLevels.push(breakthrough.level);
    await progress.save();

    return {
      unlocked: true,
      breakthrough: {
        id: breakthrough.id,
        title: breakthrough.title,
        description: breakthrough.description,
        revealMessage: breakthrough.revealMessage,
        unlocks: breakthrough.unlocks,
      }
    };
  }

  return { unlocked: false };
}

module.exports = exports;