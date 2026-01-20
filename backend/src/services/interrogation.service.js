const { generateContent, getBestModel } = require("../config/gemini");
const Witness = require("../models/witness.model");
const Evidence = require("../models/evidence.model");
const Progress = require("../models/progress.model");

class InterrogationService {
  constructor(caseId, witnessId, progressId) {
    this.caseId = caseId;
    this.witnessId = witnessId;
    this.progressId = progressId;
  }

  /**
   * Start a new interrogation thread (simplified for Gemini - just returns IDs)
   * Gemini uses stateless chat, so we track conversation in our database instead
   */
  async startThread() {
    try {
      const witness = await Witness.findOne({
        caseId: this.caseId,
        id: this.witnessId,
      });

      if (!witness) {
        throw new Error("Witness not found");
      }

      // Gemini doesn't use persistent threads like OpenAI
      // We generate unique IDs and track messages in our database
      const sessionId = `gemini_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      return {
        assistantId: `witness_${this.witnessId}`,
        threadId: sessionId,
      };
    } catch (error) {
      console.error("Error starting thread:", error);
      throw new Error(`Failed to start interrogation: ${error.message}`);
    }
  }

  /**
   * Continue interrogation using Gemini AI (REST API)
   * Converts message history to Gemini format and generates response
   */
  async continueInterrogation(
    assistantId,
    threadId,
    userMessage,
    messageHistory = [],
    context = {}
  ) {
    try {
      const witness = await Witness.findOne({
        caseId: this.caseId,
        id: this.witnessId,
      });

      if (!witness) {
        throw new Error("Witness not found");
      }

      // Build enhanced system prompt with context
      let systemPrompt = await this.buildEnhancedPrompt(witness, context, messageHistory);
      
      // Truncate system prompt if too long (aim for ~2000 tokens max = ~8000 chars)
      const MAX_PROMPT_CHARS = 4000;
      if (systemPrompt.length > MAX_PROMPT_CHARS) {
        console.log(`[Interrogation] Truncating system prompt from ${systemPrompt.length} to ${MAX_PROMPT_CHARS} chars`);
        systemPrompt = systemPrompt.substring(0, MAX_PROMPT_CHARS) + "\n\n[... Keep responses brief, 2-3 sentences.]";
      }
      
      console.log(`[Interrogation] System prompt length: ${systemPrompt.length} chars (~${Math.ceil(systemPrompt.length/4)} tokens)`);

      // Convert message history to API format - limit to last 6 messages
      const history = [];
      const recentMessages = messageHistory.slice(-6);
      
      // Add system instructions as first exchange
      history.push({ role: "user", text: `SYSTEM INSTRUCTIONS:\n${systemPrompt}\n\nYou are now in character. Respond to all questions as this character. Keep responses to 2-3 sentences.` });
      history.push({ role: "model", text: "I understand. I will respond briefly and stay in character." });
      
      // Add conversation history
      for (const msg of recentMessages) {
        if (msg.from === "user") {
          history.push({ role: "user", text: msg.text });
        } else if (msg.from === "witness") {
          history.push({ role: "model", text: msg.text });
        }
      }
      
      console.log(`[Interrogation] Total messages in history: ${history.length}`);

      // Get the best available model
      const modelName = await getBestModel();
      
      // Generate response using API
      const result = await generateContent(modelName, userMessage, history);
      
      if (!result.success) {
        throw new Error(result.error || "Failed to generate response");
      }
      
      const responseText = result.text;

      // Detect emotional state from response
      const currentEmotion =
        context.witnessEmotionalState ||
        witness.truthProfile?.emotionalState ||
        "calm";
      
      const newEmotionalState = this.detectEmotionalState(
        responseText,
        currentEmotion,
        context
      );

      return {
        success: true,
        reply: responseText,
        emotionalState: newEmotionalState,
      };
    } catch (error) {
      console.error("Error in interrogation:", error);
      
      const errorMessage = error.message?.toLowerCase() || "";
      const errorStatus = error.status || error.statusCode || 0;
      
      // Check for model not found (404) errors first
      const isModelError = 
        errorStatus === 404 ||
        errorMessage.includes("not found") ||
        errorMessage.includes("model") && errorMessage.includes("not supported");
      
      if (isModelError) {
        return {
          success: false,
          error: "MODEL_ERROR",
          reply: "The witness seems unable to respond at this moment.",
          friendlyMessage: "AI model configuration issue. Please check the model name in gemini.js config.",
        };
      }
      
      // Check for rate limit errors (429)
      const isRateLimited = 
        errorStatus === 429 || 
        errorMessage.includes("rate limit") ||
        errorMessage.includes("quota exceeded") ||
        errorMessage.includes("too many requests");
      
      if (isRateLimited) {
        return {
          success: false,
          error: "RATE_LIMIT_EXCEEDED",
          rateLimited: true,
          reply: "I apologize, Detective, but I need a moment to collect my thoughts. Perhaps we could continue this conversation a bit later?",
          friendlyMessage: "Daily AI limit reached. The interrogation will resume tomorrow, or you may continue with the investigation in other areas.",
        };
      }
      
      // Check for API key issues
      const isAuthError = 
        errorStatus === 401 || 
        errorStatus === 403 ||
        errorMessage.includes("api key") ||
        errorMessage.includes("invalid") && errorMessage.includes("key");
      
      if (isAuthError) {
        return {
          success: false,
          error: "AUTH_ERROR",
          reply: "The witness seems distracted and cannot respond right now.",
          friendlyMessage: "There's an issue with the AI configuration. Please check your API key.",
        };
      }
      
      // Generic error fallback
      return {
        success: false,
        error: error.message,
        reply: "The witness pauses, seeming uncertain how to respond...",
      };
    }
  }

  /**
   * Build enhanced prompt with context about evidence and emotional state
   */
  async buildEnhancedPrompt(witness, context, messageHistory) {
    let enhancedInstructions = witness.personaPrompt + "\n\n";

    // Add discovered evidence context
    if (context.discoveredEvidence && context.discoveredEvidence.length > 0) {
      const evidenceDetails = await Evidence.find({
        caseId: this.caseId,
        id: { $in: context.discoveredEvidence },
      }).select("id title description significance");

      enhancedInstructions += "PLAYER HAS DISCOVERED THE FOLLOWING EVIDENCE:\n";
      evidenceDetails.forEach((e) => {
        enhancedInstructions += `- ${e.title}: ${e.description}\n`;
      });
      enhancedInstructions += "\n";
    }

    // Add presented evidence context
    if (context.presentedEvidence && context.presentedEvidence.length > 0) {
      const presentedDetails = await Evidence.find({
        caseId: this.caseId,
        id: { $in: context.presentedEvidence },
      }).select("id title description");

      enhancedInstructions += "⚠️ PLAYER IS PRESENTING THIS EVIDENCE TO YOU NOW:\n";
      presentedDetails.forEach((e) => {
        enhancedInstructions += `- ${e.title}: ${e.description}\n`;
      });
      enhancedInstructions += "\nREACT APPROPRIATELY based on your character:\n";
      enhancedInstructions += "- If evidence contradicts your lies, show nervousness or defensiveness\n";
      enhancedInstructions += "- If it proves your innocence, act relieved\n";
      enhancedInstructions += "- If irrelevant, dismiss it calmly\n";
      enhancedInstructions += "- If it incriminates you, become hostile or deflect\n\n";
    }

    // Add emotional state context
    const currentEmotion =
      context.witnessEmotionalState ||
      witness.truthProfile?.emotionalState ||
      "calm";
    enhancedInstructions += `CURRENT EMOTIONAL STATE: ${currentEmotion}\n`;
    enhancedInstructions += "Adjust your tone and responses accordingly.\n\n";

    // Add pressure level context
    const pressureLevel = this.calculatePressureLevel(messageHistory, context);
    enhancedInstructions += `INTERROGATION PRESSURE: ${pressureLevel}\n`;
    if (pressureLevel === "high") {
      enhancedInstructions += "You're feeling cornered. Show more nervousness or aggression.\n";
    }
    enhancedInstructions += "\n";

    // Add response guidelines
    enhancedInstructions += "RESPONSE GUIDELINES:\n";
    enhancedInstructions += "- Keep responses to 2-4 sentences\n";
    enhancedInstructions += "- Stay in character at all times\n";
    enhancedInstructions += "- React naturally to questions and evidence\n";
    enhancedInstructions += "- Show appropriate emotion through word choice and tone\n";

    return enhancedInstructions;
  }

  /**
   * Convert our message history format to Gemini's format
   */
  buildChatHistory(messageHistory) {
    const history = [];
    
    for (const msg of messageHistory) {
      if (msg.from === "user") {
        history.push({
          role: "user",
          parts: [{ text: msg.text }],
        });
      } else if (msg.from === "witness") {
        history.push({
          role: "model",
          parts: [{ text: msg.text }],
        });
      }
    }

    return history;
  }

  /**
   * Calculate interrogation pressure level based on history and evidence
   */
  calculatePressureLevel(messageHistory, context) {
    let pressure = "low";

    const userMessages = messageHistory.filter((m) => m.from === "user");
    const evidencePresented = context.presentedEvidence?.length || 0;

    if (userMessages.length > 15 || evidencePresented > 3) {
      pressure = "high";
    } else if (userMessages.length > 8 || evidencePresented > 1) {
      pressure = "medium";
    }

    return pressure;
  }

  /**
   * Detect emotional state from response text
   */
  detectEmotionalState(response, currentState, context) {
    const lowerResponse = response.toLowerCase();

    const aggressiveWords = [
      "how dare",
      "absurd",
      "ridiculous",
      "enough",
      "accusing",
      "outrageous",
      "leave me alone",
    ];
    const nervousWords = [
      "well...",
      "i suppose",
      "perhaps",
      "not sure",
      "i think",
      "i don't know",
      "maybe",
    ];
    const defensiveWords = [
      "not true",
      "never",
      "absolutely not",
      "i would never",
      "that's a lie",
      "you have no proof",
    ];
    const desperateWords = [
      "please",
      "i beg",
      "don't",
      "you can't",
      "i'm innocent",
      "believe me",
    ];

    if (aggressiveWords.some((word) => lowerResponse.includes(word))) {
      return "aggressive";
    } else if (desperateWords.some((word) => lowerResponse.includes(word))) {
      return "desperate";
    } else if (nervousWords.some((word) => lowerResponse.includes(word))) {
      return "nervous";
    } else if (defensiveWords.some((word) => lowerResponse.includes(word))) {
      return "defensive";
    }

    // Increase nervousness when evidence is presented
    if (context.presentedEvidence?.length > 0) {
      return currentState === "calm" ? "nervous" : currentState;
    }

    return currentState;
  }
}

module.exports = { InterrogationService };