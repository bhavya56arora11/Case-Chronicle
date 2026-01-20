/**
 * AI Service - Uses OpenAI (ChatGPT) with token logging
 */
const OpenAI = require("openai");
require("dotenv").config();

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  console.error("ERROR: OPENAI_API_KEY not found in environment variables");
} else {
  console.log("OpenAI API Key loaded:", apiKey.substring(0, 10) + "..." + apiKey.substring(apiKey.length - 4));
}

const client = new OpenAI({ apiKey });

/**
 * Rough token estimation (4 chars per token average)
 */
function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

/**
 * Generate content using OpenAI ChatGPT with token logging
 */
async function generateContent(modelName, prompt, history = []) {
  try {
    // Build messages array
    const messages = [];
    let totalInputTokens = 0;
    
    // Add conversation history (limit to last 10 messages to reduce tokens)
    const recentHistory = history.slice(-10);
    
    for (const msg of recentHistory) {
      const content = msg.text;
      totalInputTokens += estimateTokens(content);
      messages.push({
        role: msg.role === "model" ? "assistant" : msg.role,
        content
      });
    }
    
    // Add current user message
    totalInputTokens += estimateTokens(prompt);
    messages.push({
      role: "user",
      content: prompt
    });
    
    console.log(`[OpenAI] Sending request:`);
    console.log(`  - Messages: ${messages.length}`);
    console.log(`  - Estimated input tokens: ~${totalInputTokens}`);
    console.log(`  - First message preview: "${messages[0]?.content?.substring(0, 100)}..."`);
    
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      temperature: 0.8,
      max_tokens: 200, // Reduced from 300
    });
    
    const text = response.choices[0]?.message?.content;
    const usage = response.usage;
    
    console.log(`[OpenAI] Response received:`);
    console.log(`  - Prompt tokens: ${usage?.prompt_tokens}`);
    console.log(`  - Completion tokens: ${usage?.completion_tokens}`);
    console.log(`  - Total tokens: ${usage?.total_tokens}`);
    
    if (!text) {
      throw new Error("No response text from OpenAI");
    }
    
    return {
      success: true,
      text,
      usage,
    };
  } catch (error) {
    console.error("OpenAI API error:", error.message);
    
    // Check if it's a rate limit error
    if (error.status === 429) {
      console.error("Rate limit hit! Consider reducing prompt size or request frequency.");
    }
    
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Get best model
 */
async function getBestModel() {
  return "gpt-4o-mini";
}

console.log("Using OpenAI with model: gpt-4o-mini");

module.exports = { generateContent, getBestModel, client, estimateTokens };
