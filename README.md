# 🤖 ChatSaaS — AI Chatbot Platform for Businesses

A full-stack SaaS platform that lets businesses create, train, and embed AI chatbots on their websites. Built with **Next.js**, **Express**, **MongoDB**, and **Socket.IO**.

![ChatSaaS Banner](https://via.placeholder.com/1200x400/0f172a/6366f1?text=ChatSaaS+—+AI+Chatbot+Platform)

---

## ✨ Features

- 🔐 **Authentication** — JWT-based login/register with role support
- 🤖 **Multi-Chatbot Management** — Create and manage multiple chatbots per account
- 📚 **Training System** — Train bots on custom FAQs, text, and knowledge base entries
- 💬 **Real-Time Chat** — Socket.IO powered live chat with typing indicators
- 📊 **Analytics Dashboard** — Message volume, response rate, satisfaction scores
- 🎨 **Widget Customizer** — Color, name, greeting — embed anywhere with one script tag
- 👥 **Admin Panel** — Manage users, bots, and platform-wide stats
- 🌙 **Dark/Light Mode** — System preference aware theming

---

## 🗂️ Project Structure

```
ai-saas-chatbot/
├── backend/                  # Express + Node.js API
│   ├── models/               # Mongoose schemas
│   ├── routes/               # API route handlers
│   ├── middleware/           # Auth, error handling
│   ├── services/             # AI engine, analytics
│   ├── utils/                # Helpers
│   └── server.js             # Entry point
│
├── frontend/                 # Next.js 14 App Router
│   ├── app/                  # Pages (App Router)
│   │   ├── dashboard/        # Main dashboard
│   │   ├── admin/            # Admin panel
│   │   ├── login/            # Auth pages
│   │   └── embed/            # Embeddable widget page
│   ├── components/           # Reusable components
│   └── lib/                  # API client, utils
│
└── docker-compose.yml        # One-command local setup
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/ai-saas-chatbot.git
cd ai-saas-chatbot
```

### 2. Setup Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run dev
```

### 3. Setup Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

### 4. Or use Docker (recommended)
```bash
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Docs: http://localhost:5000/api/docs

---

## 🔌 Embed Your Chatbot

Add this single script tag to any website:

```html
<script
  src="http://localhost:3000/embed.js"
  data-bot-id="YOUR_BOT_ID"
  data-primary-color="#6366f1"
></script>
```

---

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, get JWT |
| GET | `/api/chatbots` | List user's chatbots |
| POST | `/api/chatbots` | Create new chatbot |
| GET | `/api/chatbots/:id` | Get chatbot details |
| PUT | `/api/chatbots/:id` | Update chatbot |
| DELETE | `/api/chatbots/:id` | Delete chatbot |
| POST | `/api/chatbots/:id/train` | Add training data |
| GET | `/api/chatbots/:id/analytics` | Get analytics |
| POST | `/api/chat/:botId/message` | Send a message (public) |
| GET | `/api/admin/users` | Admin: all users |
| GET | `/api/admin/stats` | Admin: platform stats |

---

## 🧠 AI Engine (Mock → Real)

Currently uses a smart keyword-matching mock engine. To plug in a real AI:

1. Get an API key from [OpenAI](https://platform.openai.com) or [Google Gemini](https://ai.google.dev)
2. Add to `backend/.env`:
   ```
   OPENAI_API_KEY=sk-...
   AI_PROVIDER=openai
   ```
3. The `aiService.js` is already wired — just uncomment the real provider block.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, Tailwind CSS, Socket.IO Client |
| Backend | Node.js, Express.js, Socket.IO |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Real-time | Socket.IO |
| DevOps | Docker, Docker Compose |

---

## 📸 Screenshots

> Add screenshots here after running the project locally.

---

## 🤝 Contributing

Pull requests are welcome! Please open an issue first for major changes.

---

## 📄 License

MIT © 2024 — Free to use, modify, and deploy.
