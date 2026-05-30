require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Chatbot = require('../models/Chatbot');
const Message = require('../models/Message');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/chatsaas';

const seed = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await Promise.all([User.deleteMany(), Chatbot.deleteMany(), Message.deleteMany()]);
  console.log('🗑️  Cleared existing data');

  // Create admin user
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@chatsaas.io',
    password: 'admin123',
    role: 'admin',
    plan: 'enterprise',
    chatbotsLimit: -1,
    company: 'ChatSaaS',
  });

  // Create demo user
  const demo = await User.create({
    name: 'Demo User',
    email: 'demo@example.com',
    password: 'demo123',
    role: 'user',
    plan: 'pro',
    chatbotsLimit: 10,
    company: 'Acme Corp',
  });

  console.log('👤 Created users');

  // Create chatbots
  const shopBot = await Chatbot.create({
    owner: demo._id,
    name: 'ShopBot',
    description: 'E-commerce support & FAQs',
    appearance: {
      primaryColor: '#6366f1',
      botName: 'ShopBot',
      greetingMessage: 'Hi! Welcome to our store. How can I help you? 🛍️',
      placeholder: 'Ask me about orders, shipping, returns...',
      position: 'bottom-right',
    },
    personality: {
      tone: 'friendly',
      fallbackMessage: "I'm not sure about that! Please email support@shop.com or call 1-800-SHOP-NOW.",
    },
    trainingData: [
      { question: 'What is your return policy?', answer: 'We accept returns within 30 days of purchase with original receipt. Items must be in original condition.', keywords: ['return', 'refund', 'policy'] },
      { question: 'Do you offer free shipping?', answer: 'Yes! We offer free shipping on all orders over $50. Standard delivery takes 3-5 business days.', keywords: ['shipping', 'delivery', 'free'] },
      { question: 'How do I track my order?', answer: 'You will receive a tracking email within 24 hours of shipment. You can also log in to your account to check order status.', keywords: ['track', 'order', 'status'] },
      { question: 'What payment methods do you accept?', answer: 'We accept Visa, Mastercard, American Express, PayPal, and Apple Pay.', keywords: ['payment', 'pay', 'card', 'visa'] },
      { question: 'How do I cancel my order?', answer: 'Orders can be cancelled within 2 hours of placement. After that, please wait for delivery and use our return process.', keywords: ['cancel', 'cancellation'] },
      { question: 'Do you have a loyalty program?', answer: 'Yes! Join our Rewards Club to earn 1 point per $1 spent. 100 points = $5 off your next order.', keywords: ['loyalty', 'rewards', 'points'] },
      { question: 'What are your business hours?', answer: 'Our customer support is available Monday-Friday 9AM-6PM EST. Our online store is open 24/7!', keywords: ['hours', 'open', 'available', 'support'] },
      { question: 'Is my data safe with you?', answer: 'Absolutely! We use industry-standard SSL encryption and never sell your personal data to third parties.', keywords: ['data', 'privacy', 'secure', 'safe'] },
    ],
    stats: { totalMessages: 842, totalSessions: 210, satisfactionScore: 88 },
  });

  const financeBot = await Chatbot.create({
    owner: demo._id,
    name: 'FinanceBot',
    description: 'Banking & account queries',
    appearance: {
      primaryColor: '#10b981',
      botName: 'FinanceBot',
      greetingMessage: 'Hello! I can help with your banking queries. 🏦',
      placeholder: 'Ask about accounts, loans, transfers...',
      position: 'bottom-right',
    },
    personality: {
      tone: 'professional',
      fallbackMessage: 'For security reasons, please call our helpline at 1-800-BANK-NOW or visit your nearest branch.',
    },
    trainingData: [
      { question: 'How do I reset my PIN?', answer: 'You can reset your PIN via our mobile app under Settings > Security, or visit any ATM with your card.', keywords: ['pin', 'reset', 'password'] },
      { question: 'What are your loan interest rates?', answer: 'Our personal loan rates start from 6.5% APR. Mortgage rates from 3.2% APR. Visit our rates page for full details.', keywords: ['loan', 'interest', 'rate', 'mortgage'] },
      { question: 'How long does a transfer take?', answer: 'Domestic transfers: instant to 1 business day. International SWIFT transfers: 3-5 business days.', keywords: ['transfer', 'send', 'wire'] },
      { question: 'What is the daily ATM withdrawal limit?', answer: 'Standard accounts: $500/day. Premium accounts: $2,000/day. You can temporarily increase limits in the app.', keywords: ['atm', 'withdrawal', 'limit', 'cash'] },
      { question: 'How do I freeze my card?', answer: 'Open our mobile app and go to Cards > Manage Card > Freeze. You can unfreeze instantly at any time.', keywords: ['freeze', 'card', 'block', 'lost'] },
    ],
    stats: { totalMessages: 442, totalSessions: 132, satisfactionScore: 85 },
  });

  console.log('🤖 Created chatbots');

  // Create sample messages
  const sessions = ['sess_001', 'sess_002', 'sess_003', 'sess_004', 'sess_005'];
  const sampleConvos = [
    { u: 'What is your return policy?', b: 'We accept returns within 30 days of purchase with original receipt.', type: 'trained' },
    { u: 'Do you ship internationally?', b: "I'm not sure about that! Please email support@shop.com or call 1-800-SHOP-NOW.", type: 'fallback' },
    { u: 'How do I track my order?', b: 'You will receive a tracking email within 24 hours of shipment.', type: 'trained' },
    { u: 'Hello!', b: 'Hi there! How can I assist you today?', type: 'trained' },
    { u: 'What payment methods do you accept?', b: 'We accept Visa, Mastercard, American Express, PayPal, and Apple Pay.', type: 'trained' },
  ];

  const messages = [];
  for (let i = 0; i < 50; i++) {
    const convo = sampleConvos[i % sampleConvos.length];
    const daysAgo = Math.floor(Math.random() * 7);
    messages.push({
      chatbot: shopBot._id,
      sessionId: sessions[i % sessions.length],
      userMessage: convo.u,
      botResponse: convo.b,
      responseType: convo.type,
      feedback: Math.random() > 0.7 ? (Math.random() > 0.3 ? 'positive' : 'negative') : null,
      responseTime: Math.floor(Math.random() * 400) + 80,
      createdAt: new Date(Date.now() - daysAgo * 86400000 - Math.random() * 86400000),
    });
  }
  await Message.insertMany(messages);

  console.log('💬 Created sample messages');
  console.log('\n✨ Seed complete!');
  console.log('\n📋 Login credentials:');
  console.log('   Admin  → admin@chatsaas.io  / admin123');
  console.log('   Demo   → demo@example.com   / demo123');

  process.exit(0);
};

seed().catch((err) => { console.error('Seed failed:', err); process.exit(1); });
