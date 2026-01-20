const Transcript = require("../models/transcript.model");
const Witness = require("../models/witness.model");
const Progress = require("../models/progress.model");
const { InterrogationService } = require("../services/interrogation.service");
const mongoose = require("mongoose");

const startInterrogation = async (req, res) => {
  try {
    const { caseId, witnessId, progressId } = req.body;

    if (!caseId || !witnessId || !progressId) {
      return res.status(400).json({
        success: false,
        error: "Missing required parameters.",
      });
    }

    const witness = await Witness.findOne({ caseId, id: witnessId });
    if (!witness) {
      return res.status(404).json({
        success: false,
        error: "Witness not found.",
      });
    }

    // Get progress to check level requirements
    const progress = await Progress.findById(progressId);
    if (!progress) {
      return res.status(404).json({
        success: false,
        error: "Progress not found.",
      });
    }

    // Check if witness is accessible
    if (witness.requiredLevel > progress.currentLevel) {
      return res.status(403).json({
        success: false,
        error: "Witness not yet accessible",
        requiredLevel: witness.requiredLevel,
        currentLevel: progress.currentLevel,
      });
    }

    // Check breakthrough requirements
    if (witness.requiresBreakthrough) {
      const hasBreakthrough = progress.breakthroughs.some(
        (b) => b.breakthroughId === witness.requiresBreakthrough
      );
      if (!hasBreakthrough) {
        return res.status(403).json({
          success: false,
          error: "Requires breakthrough to unlock this witness",
          requiredBreakthrough: witness.requiresBreakthrough,
        });
      }
    }

    // Generate unique interrogation ID - FIX: Added this
    const interrogationId = `${witnessId}_${Date.now()}`;

    // Check if transcript already exists
    let transcript = await Transcript.findOne({
      progressId,
      witnessId,
    });

    const service = new InterrogationService(caseId, witnessId, progressId);

    if (!transcript) {
      const { assistantId, threadId } = await service.startThread();

      // FIX: Added interrogationId and userId
      transcript = await Transcript.create({
        caseId,
        progressId,
        interrogationId, // ADDED
        witnessId,
        userId: progress.userId, // ADDED
        assistantId,
        threadId,
        messages: [],
      });

      progress.transcripts.push(transcript._id);
      await progress.save();
    }

    return res.status(201).json({
      success: true,
      message: `Interrogation ${
        transcript.messages.length > 0 ? "resumed" : "started"
      } with ${witness.name}`,
      transcriptId: transcript._id,
      witness: {
        id: witness.id,
        name: witness.name,
        role: witness.role,
        emotionalState: witness.truthProfile?.emotionalState || "calm",
        suspicionLevel: witness.suspicionLevel,
      },
      existingMessages: transcript.messages.length,
    });
  } catch (err) {
    console.error("Error starting interrogation:", err);
    res.status(500).json({
      success: false,
      error: "Failed to start interrogation.",
      details: err.message,
    });
  }
};

// Keep the rest of interrogation.controller.js the same...
const sendMessage = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { transcriptId } = req.params;
    const { message, presentedEvidence } = req.body;

    if (!message?.trim()) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        error: "Message cannot be empty.",
      });
    }

    const transcript = await Transcript.findById(transcriptId).session(session);
    if (!transcript) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({
        success: false,
        error: "Transcript not found.",
      });
    }

    const progress = await Progress.findById(transcript.progressId);
    const witness = await Witness.findOne({
      caseId: transcript.caseId,
      id: transcript.witnessId,
    });

    const existingMessages = transcript.messages || [];
    const discoveredEvidence = progress.discoveries.map((d) => d.evidenceId);

    const service = new InterrogationService(
      transcript.caseId,
      transcript.witnessId,
      transcript.progressId
    );

    const aiResponse = await service.continueInterrogation(
      transcript.assistantId,
      transcript.threadId,
      message,
      existingMessages,
      {
        discoveredEvidence,
        presentedEvidence: presentedEvidence || [],
        witnessEmotionalState: witness.truthProfile?.emotionalState || "calm",
        interrogatedWitnesses: progress.witnessesInterrogated.map(
          (w) => w.witnessId
        ),
      }
    );

    if (!aiResponse.success) {
      await session.abortTransaction();
      session.endSession();
      return res.status(500).json({
        success: false,
        error: "AI failed to respond.",
        details: aiResponse.error,
      });
    }

    const witnessReply = aiResponse.reply;
    const emotionalState =
      aiResponse.emotionalState || witness.truthProfile?.emotionalState;

    const updatedMessages = [
      ...existingMessages,
      {
        from: "user",
        text: message,
        ts: new Date(),
        metadata: { presentedEvidence },
      },
      {
        from: "witness",
        role: witness.name,
        text: witnessReply,
        ts: new Date(),
        metadata: { emotionalState },
      },
    ];

    transcript.messages = updatedMessages;
    await transcript.save({ session });

    // Update witness interrogation tracking
    const alreadyInterrogated = progress.witnessesInterrogated.some(
      (w) => w.witnessId === transcript.witnessId
    );

    if (!alreadyInterrogated) {
      progress.witnessesInterrogated.push({
        witnessId: transcript.witnessId,
        interrogatedAt: new Date(),
        questionsAsked: 1,
        evidencePresented: presentedEvidence || [],
      });
    } else {
      const witnessRecord = progress.witnessesInterrogated.find(
        (w) => w.witnessId === transcript.witnessId
      );
      witnessRecord.questionsAsked += 1;
      if (presentedEvidence && presentedEvidence.length > 0) {
        witnessRecord.evidencePresented.push(...presentedEvidence);
      }
    }

    await progress.save({ session });
    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      reply: witnessReply,
      transcriptId: transcript._id,
      emotionalState,
      questionsAsked: updatedMessages.filter((m) => m.from === "user").length,
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();

    console.error("Error during interrogation:", err);

    return res.status(500).json({
      success: false,
      error: "Failed to process interrogation message.",
      details: err.message,
    });
  }
};

const endInterrogation = async (req, res) => {
  try {
    const { transcriptId } = req.params;

    const transcript = await Transcript.findById(transcriptId);
    if (!transcript) {
      return res.status(404).json({
        success: false,
        error: "Transcript not found.",
      });
    }

    const userMessages = transcript.messages.filter((m) => m.from === "user");
    const witnessMessages = transcript.messages.filter(
      (m) => m.from === "witness"
    );

    const summary = `Interrogation ended. ${userMessages.length} questions asked, ${witnessMessages.length} responses received.`;

    transcript.summary = summary;
    await transcript.save();

    return res.status(200).json({
      success: true,
      message: "Interrogation session ended successfully",
      transcriptId,
      summary,
      stats: {
        questionsAsked: userMessages.length,
        duration:
          transcript.messages.length > 0
            ? transcript.messages[transcript.messages.length - 1].ts -
              transcript.messages[0].ts
            : 0,
      },
    });
  } catch (err) {
    console.error("Error ending interrogation:", err);
    res.status(500).json({
      success: false,
      error: "Failed to end interrogation.",
      details: err.message,
    });
  }
};

const getTranscript = async (req, res) => {
  try {
    const { transcriptId } = req.params;

    const transcript = await Transcript.findById(transcriptId);
    if (!transcript) {
      return res.status(404).json({
        success: false,
        error: "Transcript not found.",
      });
    }

    const witness = await Witness.findOne({
      caseId: transcript.caseId,
      id: transcript.witnessId,
    }).select("name role suspicionLevel");

    return res.status(200).json({
      success: true,
      transcript: {
        ...transcript.toObject(),
        witness,
      },
    });
  } catch (err) {
    console.error("Error fetching transcript:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch transcript.",
      details: err.message,
    });
  }
};

module.exports = {
  startInterrogation,
  sendMessage,
  endInterrogation,
  getTranscript,
};
