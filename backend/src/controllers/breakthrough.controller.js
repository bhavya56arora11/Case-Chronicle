const Progress = require("../models/progress.model");
const CaseManifest = require("../models/caseManifest.model");
const Evidence = require("../models/evidence.model");
const Transcript = require("../models/transcript.model");

module.exports.checkBreakthrough = async (req, res) => {
  try {
    const { progressId } = req.params;
    const progress = await Progress.findById(progressId);
    if (!progress) return res.status(404).json({ error: "Progress not found" });

    const caseData = await CaseManifest.findOne({ caseId: progress.caseId });
    if (!caseData) return res.status(404).json({ error: "Case data not found" });

    const currentLevel = progress.currentLevel;
    const levelData = caseData.breakthroughs.find(b => b.level === currentLevel);

    if (!levelData) {
      return res.status(400).json({ message: "No more breakthroughs left." });
    }

    const discoveredIds = progress.discoveries.map(d => d.evidenceId);
    const allEvidenceFound = levelData.requiredEvidence.every(eid => discoveredIds.includes(eid));

    const transcripts = await Transcript.find({ progressId });
    const interrogatedIds = transcripts.map(t => t.witnessId);
    const allWitnessesDone = levelData.requiredWitnesses.every(wid => interrogatedIds.includes(wid));

    if (allEvidenceFound && allWitnessesDone) {
      progress.completedLevels.push(currentLevel);
      progress.breakthroughs.push({
        level: currentLevel,
        title: levelData.title,
        achievedAt: new Date(),
      });
      progress.currentLevel += 1;
      await progress.save();

      return res.json({
        success: true,
        message: `Breakthrough achieved: ${levelData.title}`,
        nextLevel: progress.currentLevel,
      });
    } else {
      return res.json({
        success: false,
        message: "Not enough discoveries/interrogations yet for next breakthrough.",
        missing: {
          evidence: levelData.requiredEvidence.filter(e => !discoveredIds.includes(e)),
          witnesses: levelData.requiredWitnesses.filter(w => !interrogatedIds.includes(w)),
        },
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
