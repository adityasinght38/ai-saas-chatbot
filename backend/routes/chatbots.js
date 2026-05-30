const express = require('express');
const { body, validationResult } = require('express-validator');
const Chatbot = require('../models/Chatbot');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/chatbots — List user's chatbots
router.get('/', async (req, res) => {
  try {
    const chatbots = await Chatbot.find({ owner: req.user._id })
      .select('-trainingData')
      .sort({ createdAt: -1 });

    res.json({ chatbots });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/chatbots — Create new chatbot
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Chatbot name is required'),
    body('description').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      // Check plan limits
      const count = await Chatbot.countDocuments({ owner: req.user._id });
      if (req.user.chatbotsLimit !== -1 && count >= req.user.chatbotsLimit) {
        return res.status(403).json({
          error: `You've reached your chatbot limit (${req.user.chatbotsLimit}). Upgrade your plan to create more.`,
        });
      }

      const chatbot = await Chatbot.create({
        owner: req.user._id,
        name: req.body.name,
        description: req.body.description,
        appearance: req.body.appearance,
        personality: req.body.personality,
      });

      res.status(201).json({ message: 'Chatbot created!', chatbot });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// GET /api/chatbots/:id — Get single chatbot (with training data)
router.get('/:id', async (req, res) => {
  try {
    const chatbot = await Chatbot.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found.' });
    }

    res.json({ chatbot });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/chatbots/:id — Update chatbot settings
router.put('/:id', async (req, res) => {
  try {
    const chatbot = await Chatbot.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found.' });
    }

    const allowed = ['name', 'description', 'appearance', 'personality', 'isActive', 'allowedDomains'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        chatbot[field] = req.body[field];
      }
    });

    await chatbot.save();
    res.json({ message: 'Chatbot updated.', chatbot });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/chatbots/:id — Delete chatbot
router.delete('/:id', async (req, res) => {
  try {
    const chatbot = await Chatbot.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found.' });
    }

    // Also delete associated messages
    const Message = require('../models/Message');
    await Message.deleteMany({ chatbot: req.params.id });

    res.json({ message: 'Chatbot deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Training Data ─────────────────────────────────────────────────────────────

// POST /api/chatbots/:id/train — Add training entry
router.post('/:id/train', async (req, res) => {
  try {
    const { question, answer } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ error: 'Question and answer are required.' });
    }

    const chatbot = await Chatbot.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found.' });
    }

    // Auto-extract keywords from question
    const stopWords = ['what', 'how', 'when', 'where', 'why', 'is', 'are', 'the', 'a', 'an', 'do', 'does', 'can', 'i'];
    const keywords = question
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3 && !stopWords.includes(w));

    chatbot.trainingData.push({ question, answer, keywords });
    await chatbot.save();

    const newEntry = chatbot.trainingData[chatbot.trainingData.length - 1];
    res.status(201).json({ message: 'Training entry added!', entry: newEntry });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/chatbots/:id/train/:entryId — Remove training entry
router.delete('/:id/train/:entryId', async (req, res) => {
  try {
    const chatbot = await Chatbot.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found.' });
    }

    chatbot.trainingData = chatbot.trainingData.filter(
      (entry) => entry._id.toString() !== req.params.entryId
    );

    await chatbot.save();
    res.json({ message: 'Training entry removed.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/chatbots/:id/train/bulk — Add multiple training entries at once
router.post('/:id/train/bulk', async (req, res) => {
  try {
    const { entries } = req.body; // Array of { question, answer }
    if (!Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({ error: 'Entries array is required.' });
    }

    const chatbot = await Chatbot.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found.' });
    }

    const stopWords = ['what', 'how', 'when', 'where', 'why', 'is', 'are', 'the', 'a', 'an', 'do', 'does', 'can', 'i'];
    const newEntries = entries.map(({ question, answer }) => ({
      question,
      answer,
      keywords: question
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3 && !stopWords.includes(w)),
    }));

    chatbot.trainingData.push(...newEntries);
    await chatbot.save();

    res.status(201).json({
      message: `${newEntries.length} entries added!`,
      totalEntries: chatbot.trainingData.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/chatbots/:id/embed — Get embed code
router.get('/:id/embed', async (req, res) => {
  try {
    const chatbot = await Chatbot.findOne({
      _id: req.params.id,
      owner: req.user._id,
    }).select('name appearance apiKey');

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found.' });
    }

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
    const embedCode = `<!-- ChatSaaS Widget -->
<script
  src="${clientUrl}/embed.js"
  data-bot-id="${chatbot.apiKey}"
  data-primary-color="${chatbot.appearance.primaryColor}"
  data-bot-name="${chatbot.appearance.botName}"
  defer
></script>`;

    res.json({ embedCode, apiKey: chatbot.apiKey });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
