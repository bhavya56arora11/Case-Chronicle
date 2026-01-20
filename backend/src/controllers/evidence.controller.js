const Evidence = require("../models/evidence.model");
const Progress = require("../models/progress.model");
// const {checkBreakthroughsInternal} = require("../utils/breakthroughHelper");
// Get evidence by case (filtered by player's level)
exports.getEvidenceByCase = async (req, res) => {
  try {
    const { caseId } = req.params;
    const { progressId } = req.query;

    let evidenceList;

    if (progressId) {
      // Filter by player's progress
      const progress = await Progress.findById(progressId);
      if (!progress) {
        return res.status(404).json({ 
          success: false, 
          error: "Progress not found" 
        });
      }

      // Get evidence available at current level
      evidenceList = await Evidence.find({
        caseId,
        requiredLevel: { $lte: progress.currentLevel }
      });

      // Mark which evidence is discovered
      const discoveredIds = progress.discoveries.map(d => d.evidenceId);
      evidenceList = evidenceList.map(e => ({
        ...e.toObject(),
        discovered: discoveredIds.includes(e.id),
        locked: false
      }));

      // Get locked evidence (for UI to show what's coming)
      const lockedEvidence = await Evidence.find({
        caseId,
        requiredLevel: { $gt: progress.currentLevel }
      }).select('id title requiredLevel');

      return res.json({
        success: true,
        evidence: evidenceList,
        lockedEvidence: lockedEvidence.map(e => ({
          ...e.toObject(),
          discovered: false,
          locked: true
        }))
      });
    } else {
      // Return all evidence (admin view)
      evidenceList = await Evidence.find({ caseId });
      res.json({ success: true, evidence: evidenceList });
    }
  } catch (err) {
    console.error("Evidence Fetch Error:", err);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch evidence",
      details: err.message 
    });
  }
};

// Mark evidence as discovered (with validation)
exports.markDiscovered = async (req, res) => {
  try {
    const { progressId } = req.params;
    const { evidenceId, method, location } = req.body;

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

    // Check if already discovered
    const alreadyDiscovered = progress.discoveries.some(
      d => d.evidenceId === evidenceId
    );

    if (alreadyDiscovered) {
      return res.json({
        success: true,
        message: "Evidence already discovered",
        alreadyDiscovered: true
      });
    }

    // Get evidence details
    const evidence = await Evidence.findOne({
      caseId: progress.caseId,
      id: evidenceId,
    });

    if (!evidence) {
      return res.status(404).json({
        success: false,
        error: "Evidence not found for this case"
      });
    }

    // Check if evidence is accessible at current level
    if (evidence.requiredLevel > progress.currentLevel) {
      return res.status(403).json({
        success: false,
        error: "Evidence not yet accessible",
        requiredLevel: evidence.requiredLevel,
        currentLevel: progress.currentLevel
      });
    }

    // Check breakthrough requirements
    if (evidence.requiresBreakthrough) {
      const hasBreakthrough = progress.breakthroughs.some(
        b => b.breakthroughId === evidence.requiresBreakthrough
      );
      if (!hasBreakthrough) {
        return res.status(403).json({
          success: false,
          error: "Requires breakthrough to unlock",
          requiredBreakthrough: evidence.requiresBreakthrough
        });
      }
    }

    // Check witness requirements
    if (evidence.requiresWitness && evidence.requiresWitness.length > 0) {
      const interrogatedIds = progress.witnessesInterrogated.map(w => w.witnessId);
      const hasRequiredWitnesses = evidence.requiresWitness.every(wid =>
        interrogatedIds.includes(wid)
      );
      if (!hasRequiredWitnesses) {
        return res.status(403).json({
          success: false,
          error: "Requires specific witnesses to be interrogated first",
          requiredWitnesses: evidence.requiresWitness
        });
      }
    }

    // Check evidence requirements
    if (evidence.requiresEvidence && evidence.requiresEvidence.length > 0) {
      const discoveredIds = progress.discoveries.map(d => d.evidenceId);
      const hasRequiredEvidence = evidence.requiresEvidence.every(eid =>
        discoveredIds.includes(eid)
      );
      if (!hasRequiredEvidence) {
        return res.status(403).json({
          success: false,
          error: "Requires other evidence to be found first",
          requiredEvidence: evidence.requiresEvidence
        });
      }
    }

    // Add discovery
    progress.discoveries.push({
      evidenceId,
      discoveredAt: new Date(),
      discoveredBy: method === "partner" ? "partner" : "player",
      method: method || "found",
      location: location || evidence.location,
    });

    await progress.save();

    // Auto-check for breakthroughs
    // (In production, you'd call this via middleware or event)
    const breakthroughCheck = await checkBreakthroughsInternal(progress);

    return res.json({
      success: true,
      message: "Evidence marked as discovered",
      evidence: {
        id: evidence.id,
        title: evidence.title,
        type: evidence.type,
        significance: evidence.significance,
      },
      breakthroughUnlocked: breakthroughCheck.unlocked || false,
      breakthrough: breakthroughCheck.breakthrough || null
    });
  } catch (err) {
    console.error("Evidence Mark Error:", err);
    res.status(500).json({ 
      success: false, 
      error: "Error marking evidence",
      details: err.message 
    });
  }
};

// Connect evidence pieces
exports.connectEvidence = async (req, res) => {
  try {
    const { progressId } = req.params;
    const { fromEvidenceId, toEvidenceId, connectionType, notes } = req.body;

    if (!fromEvidenceId || !toEvidenceId) {
      return res.status(400).json({
        success: false,
        error: "Both fromEvidenceId and toEvidenceId are required"
      });
    }

    if (fromEvidenceId === toEvidenceId) {
      return res.status(400).json({
        success: false,
        error: "Cannot connect evidence to itself"
      });
    }

    const progress = await Progress.findById(progressId);
    if (!progress) {
      return res.status(404).json({
        success: false,
        error: "Progress not found"
      });
    }

    // Check if both evidence pieces are discovered
    const discoveredIds = progress.discoveries.map(d => d.evidenceId);
    if (!discoveredIds.includes(fromEvidenceId) || !discoveredIds.includes(toEvidenceId)) {
      return res.status(403).json({
        success: false,
        error: "Both evidence pieces must be discovered before connecting"
      });
    }

    // Check if connection already exists
    const existingConnection = progress.evidenceConnections.find(
      c => (c.fromEvidenceId === fromEvidenceId && c.toEvidenceId === toEvidenceId) ||
           (c.fromEvidenceId === toEvidenceId && c.toEvidenceId === fromEvidenceId)
    );

    if (existingConnection) {
      return res.json({
        success: true,
        message: "Connection already exists",
        alreadyExists: true
      });
    }

    // Add connection
    progress.evidenceConnections.push({
      fromEvidenceId,
      toEvidenceId,
      connectionType: connectionType || "relates_to",
      notes: notes || "",
      createdAt: new Date(),
    });

    await progress.save();

    // Check if this connection unlocks a breakthrough
    const breakthroughCheck = await checkBreakthroughsInternal(progress);

    res.json({
      success: true,
      message: "Evidence connected successfully",
      connection: progress.evidenceConnections[progress.evidenceConnections.length - 1],
      breakthroughUnlocked: breakthroughCheck.unlocked || false,
      breakthrough: breakthroughCheck.breakthrough || null
    });
  } catch (err) {
    console.error("Evidence Connection Error:", err);
    res.status(500).json({
      success: false,
      error: "Error connecting evidence",
      details: err.message
    });
  }
};

// Get evidence connections
exports.getEvidenceConnections = async (req, res) => {
  try {
    const { progressId } = req.params;

    const progress = await Progress.findById(progressId);
    if (!progress) {
      return res.status(404).json({
        success: false,
        error: "Progress not found"
      });
    }

    // Populate evidence details for connections
    const connections = await Promise.all(
      progress.evidenceConnections.map(async (conn) => {
        const fromEvidence = await Evidence.findOne({
          caseId: progress.caseId,
          id: conn.fromEvidenceId
        }).select('id title type');

        const toEvidence = await Evidence.findOne({
          caseId: progress.caseId,
          id: conn.toEvidenceId
        }).select('id title type');

        return {
          ...conn.toObject(),
          fromEvidence,
          toEvidence
        };
      })
    );

    res.json({
      success: true,
      connections
    });
  } catch (err) {
    console.error("Error getting evidence connections:", err);
    res.status(500).json({
      success: false,
      error: "Error fetching evidence connections",
      details: err.message
    });
  }
};

// Internal helper function for breakthrough checking
async function checkBreakthroughsInternal(progress) {
  const Breakthrough = require("../models/breakthrough.model");
  
  const breakthrough = await Breakthrough.findOne({
    caseId: progress.caseId,
    level: progress.currentLevel,
  });

  if (!breakthrough) return { unlocked: false };

  // Check if already achieved
  if (progress.breakthroughs.some(b => b.breakthroughId === breakthrough.id)) {
    return { unlocked: false };
  }

  // Check requirements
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

exports.markDiscovered = async (req, res) => {
  try {
    const { progressId } = req.params;
    const { evidenceId, method, location } = req.body;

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

    const alreadyDiscovered = progress.discoveries.some(
      d => d.evidenceId === evidenceId
    );

    if (alreadyDiscovered) {
      return res.json({
        success: true,
        message: "Evidence already discovered",
        alreadyDiscovered: true
      });
    }

    const evidence = await Evidence.findOne({
      caseId: progress.caseId,
      id: evidenceId,
    });

    if (!evidence) {
      return res.status(404).json({
        success: false,
        error: "Evidence not found for this case"
      });
    }

    if (evidence.requiredLevel > progress.currentLevel) {
      return res.status(403).json({
        success: false,
        error: "Evidence not yet accessible",
        requiredLevel: evidence.requiredLevel,
        currentLevel: progress.currentLevel
      });
    }

    if (evidence.requiresBreakthrough) {
      const hasBreakthrough = progress.breakthroughs.some(
        b => b.breakthroughId === evidence.requiresBreakthrough
      );
      if (!hasBreakthrough) {
        return res.status(403).json({
          success: false,
          error: "Requires breakthrough to unlock",
          requiredBreakthrough: evidence.requiresBreakthrough
        });
      }
    }

    progress.discoveries.push({
      evidenceId,
      discoveredAt: new Date(),
      discoveredBy: method === "partner" ? "partner" : "player",
      method: method || "found",
      location: location || evidence.location,
    });

    await progress.save();

    // FIX: Use the helper function
    const breakthroughCheck = await checkBreakthroughsInternal(progress);

    return res.json({
      success: true,
      message: "Evidence marked as discovered",
      evidence: {
        id: evidence.id,
        title: evidence.title,
        type: evidence.type,
        significance: evidence.significance,
      },
      breakthroughUnlocked: breakthroughCheck.unlocked || false,
      breakthrough: breakthroughCheck.breakthrough || null
    });
  } catch (err) {
    console.error("Evidence Mark Error:", err);
    res.status(500).json({ 
      success: false, 
      error: "Error marking evidence",
      details: err.message 
    });
  }
};

module.exports = exports