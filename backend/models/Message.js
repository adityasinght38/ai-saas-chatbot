const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    chatbot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chatbot',
      required: true,
    },
    sessionId: {
      type: String,
      required: true,
    },
    // User's message
    userMessage: {
      type: String,
      required: true,
      trim: true,
    },
    // Bot's response
    botResponse: {
      type: String,
      required: true,
    },
    // Did it match a training entry or use fallback?
    responseType: {
      type: String,
      enum: ['trained', 'ai', 'fallback'],
      default: 'fallback',
    },
    // User feedback
    feedback: {
      type: String,
      enum: ['positive', 'negative', null],
      default: null,
    },
    // Response time in ms
    responseTime: {
      type: Number,
      default: 0,
    },
    // Visitor metadata
    visitorInfo: {
      ip: String,
      userAgent: String,
      page: String, // URL where the widget was embedded
    },
  },
  {
    timestamps: true,
  }
);

messageSchema.index({ chatbot: 1, createdAt: -1 });
messageSchema.index({ chatbot: 1, sessionId: 1 });

module.exports = mongoose.model('Message', messageSchema);
