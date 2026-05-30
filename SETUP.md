# 🚀 Quick Start Guide

## Option 1: Manual Setup (Recommended for development)

### Step 1: Start MongoDB
Make sure MongoDB is running locally:
```bash
# macOS
brew services start mongodb-community

# Ubuntu/Linux
sudo systemctl start mongod

# Or use MongoDB Atlas (cloud) — update MONGO_URI in backend/.env
```

### Step 2: Start Backend
```bash
cd backend
cp .env.example .env      # Edit if needed
npm install
npm run seed              # Optional: load demo data
npm run dev               # Runs on http://localhost:5000
```

### Step 3: Start Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev               # Runs on http://localhost:3000
```

### Step 4: Open App
Visit http://localhost:3000

**Demo login:**
- User: `demo@example.com` / `demo123`
- Admin: `admin@chatsaas.io` / `admin123`

---

## Option 2: Docker (One command)
```bash
docker-compose up --build
```
App at http://localhost:3000

---

## Connecting a Real AI (OpenAI / Gemini)

1. Get API key from OpenAI or Google
2. Edit `backend/.env`:
   ```
   AI_PROVIDER=openai
   OPENAI_API_KEY=sk-...
   ```
3. Restart backend — no other changes needed

---

## Embed Widget on Any Website
```html
<script
  src="http://localhost:3000/embed.js"
  data-bot-id="YOUR_BOT_API_KEY"
  defer
></script>
```

---

## Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: AI SaaS Chatbot Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ai-saas-chatbot.git
git push -u origin main
```
