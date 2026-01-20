const Case = require("../models/case.model");
const Evidence = require("../models/evidence.model");
const Witness = require("../models/witness.model");
const Breakthrough = require("../models/breakthrough.model");

// Get all cases (with filters)
exports.getAllCases = async (req, res) => {
  try {
    const { difficulty, tags, search } = req.query;

    let query = {};

    if (difficulty) {
      query.difficulty = difficulty;
    }

    if (tags) {
      const tagArray = tags.split(',');
      query.tags = { $in: tagArray };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const cases = await Case.find(query)
      .select('_id title description location date difficulty estimatedTimeMinutes tags timesPlayed solveRate')
      .sort('-createdAt');

    res.json({
      success: true,
      cases,
      total: cases.length
    });
  } catch (err) {
    console.error("Error fetching cases:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch cases",
      details: err.message
    });
  }
};

// Get case overview
exports.getCaseOverview = async (req, res) => {
  try {
    const { caseId } = req.params;

    const caseData = await Case.findById(caseId);
    if (!caseData) {
      return res.status(404).json({
        success: false,
        error: "Case not found"
      });
    }

    // Get statistics
    const totalEvidence = await Evidence.countDocuments({ caseId });
    const totalWitnesses = await Witness.countDocuments({ caseId });
    const totalBreakthroughs = await Breakthrough.countDocuments({ caseId });

    res.json({
      success: true,
      case: {
        ...caseData.toObject(),
        statistics: {
          totalEvidence,
          totalWitnesses,
          totalBreakthroughs,
          levels: caseData.totalLevels
        }
      }
    });
  } catch (err) {
    console.error("Error fetching case overview:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch case overview",
      details: err.message
    });
  }
};

module.exports = exports;