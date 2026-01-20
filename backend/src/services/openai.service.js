const OpenAI = require("openai");
require("dotenv").config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

exports.generateContextualHint = async (caseId, context) => {
  try {
    const breakthrough = context.breakthroughProgress;

    let hintPrompt = `You are a detective's partner providing a subtle hint.

CURRENT SITUATION:
- Investigation Level: ${context.currentLevel} of ${context.maxLevel}
- Evidence discovered: ${context.discoveredEvidence?.length || 0} pieces
- Witnesses interrogated: ${context.interrogatedWitnesses?.length || 0}

`;

    if (breakthrough) {
      hintPrompt += `TO UNLOCK NEXT BREAKTHROUGH: "${breakthrough.title}"

MISSING:`;

      if (breakthrough.missingEvidence?.length > 0) {
        hintPrompt += `\n- ${breakthrough.missingEvidence.length} more evidence pieces`;
      }

      if (breakthrough.missingWitnesses?.length > 0) {
        hintPrompt += `\n- ${breakthrough.missingWitnesses.length} more witnesses to question`;
      }

      hintPrompt += `\n\nProvide a SUBTLE hint that guides toward ONE missing element. Keep under 3 sentences. Be indirect.`;
    } else {
      hintPrompt += `\nProvide encouragement about evidence connections. Keep under 2 sentences.`;
    }

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an experienced detective partner. Give subtle hints, never direct answers.",
        },
        {
          role: "user",
          content: hintPrompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 100,
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error("Error generating hint:", error);
    return "Your partner is reviewing the evidence. Try examining what you've found more carefully.";
  }
};

exports.generatePartnerHint = async (caseId) => {
  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a detective's partner providing a helpful hint.",
        },
        {
          role: "user",
          content: `Provide a subtle hint for the investigation. Keep it under 2 sentences.`,
        },
      ],
      temperature: 0.7,
      max_tokens: 80,
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error("Error generating partner hint:", error);
    return "Consider re-examining the evidence you've already collected.";
  }
};

exports.generateAIResponse = async ({ personaPrompt, messages }) => {
  try {
    const formatted = [
      { role: "system", content: personaPrompt },
      ...messages.map((m) => ({
        role: m.from === "user" ? "user" : "assistant",
        content: m.text,
      })),
    ];

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: formatted,
      temperature: 0.8,
      max_tokens: 200,
      presence_penalty: 0.3,
    });

    return completion.choices[0].message.content.trim();
  } catch (err) {
    console.error("OpenAI Error:", err.message);
    return "The witness remains silent for now.";
  }
};

module.exports = exports;