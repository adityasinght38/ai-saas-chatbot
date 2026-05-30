const express = require('express');
const Chatbot = require('../models/Chatbot');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// GET /api/analytics/:botId — Full analytics for a chatbot
router.get('/:botId', async (req, res) => {
  try {
    // Verify ownership
    const chatbot = await Chatbot.findOne({
      _id: req.params.botId,
      owner: req.user._id,
    }).select('name stats');

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found.' });
    }

    const { range = '7d' } = req.query;
    const rangeMap = { '24h': 1, '7d': 7, '30d': 30, '90d': 90 };
    const days = rangeMap[range] || 7;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // Messages in range
    const messages = await Message.find({
      chatbot: req.params.botId,
      createdAt: { $gte: since },
    });

    // Total stats
    const totalMessages = messages.length;
    const uniqueSessions = new Set(messages.map((m) => m.sessionId)).size;
    const positiveCount = messages.filter((m) => m.feedback === 'positive').length;
    const negativeCount = messages.filter((m) => m.feedback === 'negative').length;
    const feedbackTotal = positiveCount + negativeCount;
    const satisfactionRate = feedbackTotal > 0 ? Math.round((positiveCount / feedbackTotal) * 100) : null;

    // Response type breakdown
    const responseTypes = {
      trained: messages.filter((m) => m.responseType === 'trained').length,
      ai: messages.filter((m) => m.responseType === 'ai').length,
      fallback: messages.filter((m) => m.responseType === 'fallback').length,
    };

    // Avg response time
    const avgResponseTime =
      messages.length > 0
        ? Math.round(messages.reduce((acc, m) => acc + (m.responseTime || 0), 0) / messages.length)
        : 0;

    // Messages per day (for chart)
    const dailyData = {};
    for (let i = 0; i < days; i++) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().split('T')[0];
      dailyData[key] = 0;
    }
    messages.forEach((m) => {
      const key = m.createdAt.toISOString().split('T')[0];
      if (dailyData[key] !== undefined) dailyData[key]++;
    });

    const chartData = Object.entries(dailyData)
      .reverse()
      .map(([date, count]) => ({ date, count }));

    // Top queries (most common user messages)
    const queryCount = {};
    messages.forEach((m) => {
      const q = m.userMessage.toLowerCase().trim();
      queryCount[q] = (queryCount[q] || 0) + 1;
    });
    const topQueries = Object.entries(queryCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([query, count]) => ({ query, count }));

    // Fallback rate
    const fallbackRate =
      totalMessages > 0 ? Math.round((responseTypes.fallback / totalMessages) * 100) : 0;

    res.json({
      chatbotName: chatbot.name,
      range,
      overview: {
        totalMessages,
        uniqueSessions,
        satisfactionRate,
        avgResponseTime,
        fallbackRate,
      },
      responseTypes,
      chartData,
      topQueries,
      feedback: { positive: positiveCount, negative: negativeCount },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/:botId/messages — Paginated message history
router.get('/:botId/messages', async (req, res) => {
  try {
    const chatbot = await Chatbot.findOne({
      _id: req.params.botId,
      owner: req.user._id,
    });

    if (!chatbot) return res.status(404).json({ error: 'Chatbot not found.' });

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      Message.find({ chatbot: req.params.botId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Message.countDocuments({ chatbot: req.params.botId }),
    ]);

    res.json({
      messages,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/overview — Dashboard overview (all bots)
router.get('/overview/summary', async (req, res) => {
  try {
    const chatbots = await Chatbot.find({ owner: req.user._id });
    const botIds = chatbots.map((b) => b._id);

    const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [messages7d, messages30d] = await Promise.all([
      Message.countDocuments({ chatbot: { $in: botIds }, createdAt: { $gte: since7d } }),
      Message.countDocuments({ chatbot: { $in: botIds }, createdAt: { $gte: since30d } }),
    ]);

    res.json({
      totalBots: chatbots.length,
      activeBots: chatbots.filter((b) => b.isActive).length,
      messages7d,
      messages30d,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
