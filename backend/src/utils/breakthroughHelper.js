const Breakthrough = require("../models/breakthrough.model");

async function checkBreakthroughsInternal(progress) {
  const breakthrough = await Breakthrough.findOne({
    caseId: progress.caseId,
    level: progress.currentLevel,
  });

  if (!breakthrough) return { unlocked: false };

  // Check if already achieved
  if (
    progress.breakthroughs.some((b) => b.breakthroughId === breakthrough.id)
  ) {
    return { unlocked: false };
  }

  // Check requirements
  const discoveredIds = progress.discoveries.map((d) => d.evidenceId);
  const missingEvidence = breakthrough.requiredEvidence.filter(
    (eid) => !discoveredIds.includes(eid)
  );

  const interrogatedIds = progress.witnessesInterrogated.map(
    (w) => w.witnessId
  );
  const missingWitnesses = breakthrough.requiredWitnesses.filter(
    (wid) => !interrogatedIds.includes(wid)
  );

  const requirementsMet =
    missingEvidence.length === 0 && missingWitnesses.length === 0;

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
      },
    };
  }

  return { unlocked: false };
}

module.exports = { checkBreakthroughsInternal };