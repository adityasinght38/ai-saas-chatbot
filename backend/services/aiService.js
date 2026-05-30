/**
 * AI Service
 * Currently uses a smart mock engine.
 * To switch to a real provider, set AI_PROVIDER in .env
 */

// ─── Mock AI Engine ────────────────────────────────────────────────────────────
const GENERIC_RESPONSES = {
  greeting: [
    "Hello! How can I assist you today?",
    "Hi there! What can I help you with?",
    "Hey! Great to see you. How can I help?",
  ],
  farewell: [
    "Goodbye! Feel free to come back anytime.",
    "Take care! Don't hesitate to reach out if you need help.",
    "See you later! Have a wonderful day!",
  ],
  thanks: [
    "You're welcome! Anything else I can help with?",
    "Happy to help! Let me know if you have more questions.",
    "Glad I could assist! Is there anything else?",
  ],
  confused: [
    "I'm not quite sure I understand. Could you rephrase that?",
    "Could you give me a bit more detail on that?",
    "I want to make sure I help correctly — can you clarify?",
  ],
  pricing: [
    "For pricing information, please visit our website or contact our sales team.",
    "Our pricing starts at $9/month. You can find full details on our pricing page.",
  ],
  hours: [
    "We're available Monday–Friday, 9AM–6PM EST.",
    "Our support team operates 24/7! We'll get back to you as soon as possible.",
  ],
  contact: [
    "You can reach us at support@company.com or call +1-800-000-0000.",
    "Our support team is available via email, phone, or live chat.",
  ],
};

const KEYWORD_MAP = {
  greeting: ['hello', 'hi', 'hey', 'howdy', 'good morning', 'good afternoon', 'good evening', 'what\'s up', 'sup'],
  farewell: ['bye', 'goodbye', 'see you', 'later', 'cya', 'farewell', 'thanks bye'],
  thanks: ['thank', 'thanks', 'appreciate', 'helpful', 'great help', 'awesome'],
  pricing: ['price', 'pricing', 'cost', 'how much', 'fee', 'plan', 'subscription', 'charge'],
  hours: ['hours', 'open', 'available', 'when', 'time', 'schedule', 'working hours'],
  contact: ['contact', 'email', 'phone', 'call', 'reach', 'support', 'help desk'],
};

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function detectIntent(message) {
  const lower = message.toLowerCase();
  for (const [intent, keywords] of Object.entries(KEYWORD_MAP)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return intent;
    }
  }
  return null;
}

function searchTrainingData(message, trainingData) {
  if (!trainingData || trainingData.length === 0) return null;

  const lower = message.toLowerCase();
  const words = lower.split(/\s+/).filter((w) => w.length > 3);

  let bestMatch = null;
  let bestScore = 0;

  for (const entry of trainingData) {
    let score = 0;

    // Check keywords
    for (const keyword of entry.keywords || []) {
      if (lower.includes(keyword)) score += 2;
    }

    // Check question similarity (word overlap)
    const questionWords = entry.question.toLowerCase().split(/\s+/);
    for (const word of words) {
      if (questionWords.includes(word)) score += 1;
    }

    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  // Only use if score is decent
  return bestScore >= 2 ? bestMatch : null;
}

// ─── Real AI Provider (OpenAI) ─────────────────────────────────────────────────
async function callOpenAI(message, context, personality) {
  // Uncomment when you have an API key:
  /*
  const { OpenAI } = require('openai');
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const systemPrompt = `You are a helpful ${personality.tone} customer support assistant.
  ${context ? `Knowledge base:\n${context}` : ''}
  Keep responses concise and helpful.`;

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message },
    ],
    max_tokens: 300,
  });

  return response.choices[0].message.content;
  */
  throw new Error('OpenAI not configured');
}

// ─── Real AI Provider (Gemini) ─────────────────────────────────────────────────
async function callGemini(message, context, personality) {
  // Uncomment when you have an API key:
  /*
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

  const prompt = `You are a ${personality.tone} customer support assistant.
  ${context ? `Knowledge base:\n${context}\n\n` : ''}
  User: ${message}
  Assistant:`;

  const result = await model.generateContent(prompt);
  return result.response.text();
  */
  throw new Error('Gemini not configured');
}

// ─── Main Entry Point ──────────────────────────────────────────────────────────
async function generateResponse(message, chatbot) {
  const startTime = Date.now();

  try {
    // 1. Try real AI provider first
    if (process.env.AI_PROVIDER === 'openai' && process.env.OPENAI_API_KEY) {
      const context = chatbot.trainingData
        .map((t) => `Q: ${t.question}\nA: ${t.answer}`)
        .join('\n\n');
      const response = await callOpenAI(message, context, chatbot.personality);
      return { response, type: 'ai', responseTime: Date.now() - startTime };
    }

    if (process.env.AI_PROVIDER === 'gemini' && process.env.GEMINI_API_KEY) {
      const context = chatbot.trainingData
        .map((t) => `Q: ${t.question}\nA: ${t.answer}`)
        .join('\n\n');
      const response = await callGemini(message, context, chatbot.personality);
      return { response, type: 'ai', responseTime: Date.now() - startTime };
    }
  } catch (err) {
    console.warn('AI provider failed, falling back to mock engine:', err.message);
  }

  // 2. Search training data
  const trained = searchTrainingData(message, chatbot.trainingData);
  if (trained) {
    return {
      response: trained.answer,
      type: 'trained',
      responseTime: Date.now() - startTime,
    };
  }

  // 3. Generic intent detection
  const intent = detectIntent(message);
  if (intent && GENERIC_RESPONSES[intent]) {
    return {
      response: pickRandom(GENERIC_RESPONSES[intent]),
      type: 'trained',
      responseTime: Date.now() - startTime,
    };
  }

  // 4. Fallback
  return {
    response: chatbot.personality.fallbackMessage,
    type: 'fallback',
    responseTime: Date.now() - startTime,
  };
}

module.exports = { generateResponse };
