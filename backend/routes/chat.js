const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Chatbot = require('../models/Chatbot');
const Message = require('../models/Message');
const { generateResponse } = require('../services/aiService');

const router = express.Router();

// POST /api/chat/:botId/message — Public endpoint (no auth needed for widget)
router.post('/:botId/message', async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    // Look up chatbot by apiKey
    const chatbot = await Chatbot.findOne({ apiKey: req.params.botId, isActive: true });

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found or inactive.' });
    }

    // Generate session ID if not provided
    const sid = sessionId || uuidv4();

    // Get AI response
    const { response, type, responseTime } = await generateResponse(message, chatbot);

    // Save message to DB
    const savedMessage = await Message.create({
      chatbot: chatbot._id,
      sessionId: sid,
      userMessage: message.trim(),
      botResponse: response,
      responseType: type,
      responseTime,
      visitorInfo: {
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        page: req.headers['referer'] || '',
      },
    });

    // Update chatbot stats
    await Chatbot.findByIdAndUpdate(chatbot._id, {
      $inc: { 'stats.totalMessages': 1 },
    });

    // Emit to socket room (for real-time dashboard)
    const io = req.app.get('io');
    if (io) {
      io.to(`bot_${chatbot._id}`).emit('new_message', {
        id: savedMessage._id,
        userMessage: message,
        botResponse: response,
        responseType: type,
        sessionId: sid,
        timestamp: savedMessage.createdAt,
      });
    }

    res.json({
      response,
      sessionId: sid,
      messageId: savedMessage._id,
      responseType: type,
    });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: 'Failed to process message.' });
  }
});

// POST /api/chat/:messageId/feedback — Submit feedback on a message
router.post('/:messageId/feedback', async (req, res) => {
  try {
    const { feedback } = req.body; // 'positive' or 'negative'
    if (!['positive', 'negative'].includes(feedback)) {
      return res.status(400).json({ error: 'Feedback must be positive or negative.' });
    }

    const message = await Message.findByIdAndUpdate(
      req.params.messageId,
      { feedback },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    res.json({ message: 'Feedback recorded. Thank you!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/chat/:botId/config — Get bot config for widget (public)
router.get('/:botId/config', async (req, res) => {
  try {
    const chatbot = await Chatbot.findOne({
      apiKey: req.params.botId,
      isActive: true,
    }).select('name appearance personality.tone');

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found.' });
    }

    res.json({
      botId: req.params.botId,
      name: chatbot.appearance.botName,
      greetingMessage: chatbot.appearance.greetingMessage,
      primaryColor: chatbot.appearance.primaryColor,
      placeholder: chatbot.appearance.placeholder,
      position: chatbot.appearance.position,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
