const express = require("express");
const router = express.Router();

// Controllers
const progress = require("../controllers/progress.controller");
const interrogation = require("../controllers/interrogation.controller");
const partner = require("../controllers/partner.controller");
const evidence = require("../controllers/evidence.controller");
const caseController = require("../controllers/case.controller");
const authController = require("../controllers/auth.controller");
const profileController = require("../controllers/profile.controller");

// Middleware
const authMiddleware = require("../middleware/auth.middleware");

router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);

router.get("/cases", caseController.getAllCases);
router.get("/cases/:caseId/overview", caseController.getCaseOverview);

router.use(authMiddleware);

// Auth - Get current user
router.get("/auth/me", authController.getCurrentUser);

// Profile routes
router.get("/profile", profileController.getProfile);
router.put("/profile", profileController.updateProfile);
router.post("/profile/stats", profileController.updateStats);
router.get("/profile/achievements", profileController.getAchievements);

// PROGRESS ROUTES
router.post("/progress/start", progress.startCase);
router.get("/progress/:progressId", progress.getProgress);
router.get("/progress/:progressId/available-actions", progress.getAvailableActions);
router.get("/progress/:progressId/analytics", progress.getAnalytics);
router.post("/progress/:progressId/submit-solution", progress.submitSolution);
router.post("/progress/:progressId/check-breakthroughs", progress.checkBreakthroughs);

// Notes
router.post("/progress/:progressId/notes", progress.addNote);
router.put("/progress/:progressId/notes/:noteId", progress.updateNote);
router.delete("/progress/:progressId/notes/:noteId", progress.deleteNote);

// INTERROGATION ROUTES
router.post("/interrogation/start", interrogation.startInterrogation);
router.post("/interrogation/:transcriptId/message", interrogation.sendMessage);
router.post("/interrogation/:transcriptId/end", interrogation.endInterrogation);
router.get("/interrogation/:transcriptId", interrogation.getTranscript);

// PARTNER ROUTES
router.post("/partner/:progressId/hint", partner.getHint);
router.post("/partner/:progressId/discovery", partner.partnerDiscovery);

// EVIDENCE ROUTES
router.get("/evidence/:caseId", evidence.getEvidenceByCase);
router.post("/evidence/:progressId/mark", evidence.markDiscovered);
router.post("/evidence/:progressId/connect", evidence.connectEvidence);
router.get("/evidence/:progressId/connections", evidence.getEvidenceConnections);

module.exports = router;