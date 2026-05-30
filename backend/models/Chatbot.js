const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const trainingEntrySchema = new mongoose.Schema({
  question: { type: String, required: true, trim: true },
  answer: { type: String, required: true, trim: true },
  keywords: [{ type: String, lowercase: true }],
  createdAt: { type: Date, default: Date.now },
});

const chatbotSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Chatbot name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    apiKey: {
      type: String,
      unique: true,
      default: () => `bot_${uuidv4().replace(/-/g, '')}`,
    },
    // Widget appearance
    appearance: {
      primaryColor: { type: String, default: '#6366f1' },
      botName: { type: String, default: 'Assistant' },
      greetingMessage: {
        type: String,
        default: 'Hi! How can I help you today? 👋',
      },
      placeholder: { type: String, default: 'Type your message...' },
      position: { type: String, enum: ['bottom-right', 'bottom-left'], default: 'bottom-right' },
    },
    // AI personality settings
    personality: {
      tone: {
        type: String,
        enum: ['professional', 'friendly', 'casual', 'formal'],
        default: 'friendly',
      },
      fallbackMessage: {
        type: String,
        default: "I'm sorry, I don't have information about that. Please contact our support team.",
      },
    },
    // Training data
    trainingData: [trainingEntrySchema],
    // Status
    isActive: { type: Boolean, default: true },
    isPublic: { type: Boolean, default: true },
    // Allowed domains for embedding
    allowedDomains: [{ type: String }],
    // Stats (quick access — detailed in Message model)
    stats: {
      totalMessages: { type: Number, default: 0 },
      totalSessions: { type: Number, default: 0 },
      satisfactionScore: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster lookup
chatbotSchema.index({ owner: 1 });
chatbotSchema.index({ apiKey: 1 });

module.exports = mongoose.model('Chatbot', chatbotSchema);
