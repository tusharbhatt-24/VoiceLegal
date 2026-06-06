# ⚖️ VoiceLegal — AI-Powered Indian Legal Awareness Platform

> **Free, bilingual (Hindi + English), AI-powered legal guidance for every Indian citizen.**

---

## ✨ Features

| Feature | Details |
|---|---|
| 🎙️ **Voice Input** | Hindi & English via Web Speech API (Chrome) |
| 🤖 **AI Legal Assistant** | Streaming GPT-4o via GitHub Models |
| 📍 **Legal Aid Finder** | NALSA centres + Google Places integration |
| 📚 **Know Your Rights** | RTI, Domestic Violence, Labour, Consumer, Property, Fundamental Rights |
| 🌐 **Bilingual UI** | Full Hindi/English toggle including Devanagari rendering |
| 📞 **Emergency Helplines** | NALSA (15100), Police (100), Women (181), Cyber (1930) |
| 💾 **Chat History** | MongoDB Atlas persistence per session |

## 🚀 Quick Start

### 1. Install

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment

```bash
cd server && cp .env.example .env
# Edit .env with your keys
```

Edit `server/.env` and add **one** AI key (pick whichever is easiest):

| Provider | Env variable | Get a key |
|----------|--------------|-----------|
| **Groq** (recommended, free) | `GROQ_API_KEY` | https://console.groq.com/keys |
| **Google Gemini** (free tier) | `GEMINI_API_KEY` | https://aistudio.google.com/apikey |
| **OpenAI** | `OPENAI_API_KEY` | https://platform.openai.com/api-keys |
| **GitHub Models** | `GITHUB_TOKEN` | https://github.com/settings/tokens (`models:read`) |
| **Ollama** (local, no key) | — | Install [Ollama](https://ollama.com), run `ollama pull llama3.2` |

```env
PORT=3001
GROQ_API_KEY=gsk_your_key_here    # example — use any one provider above
CLIENT_URL=http://localhost:5173
```

Restart the server after saving `.env`. On startup you should see: `AI provider: groq (llama-3.3-70b-versatile)`.

Without any key, the chat uses built-in legal guides for common topics (RTI, domestic violence, NALSA, etc.).

### 3. Run

**Terminal 1 — Backend:**
```bash
cd server && npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd client && npm run dev
```

Open **http://localhost:5173** 🎉

---

## 🏗️ Architecture

```
voicelegal/
├── server/                    # Node.js + Express Backend
│   ├── routes/
│   │   ├── chat.js            # GPT-4o streaming (GitHub Models)
│   │   ├── legal.js           # Legal categories + helplines data
│   │   └── centres.js         # Legal aid centres (mock + Google Places)
│   ├── models/
│   │   └── Conversation.js    # MongoDB schema
│   └── server.js
│
└── client/                    # React + Vite + Tailwind CSS Frontend
    └── src/
        ├── components/        # Navbar, Hero, Chat, Map, Cards, Footer
        ├── hooks/             # useSpeechRecognition, useChat
        ├── services/          # API service layer
        └── context/           # Language (Hindi/English) context
```

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Server health check |
| POST | /api/chat | Stream GPT-4o response (SSE) |
| GET | /api/chat/history/:sessionId | Get conversation history |
| GET | /api/legal/categories | Legal topic categories |
| GET | /api/legal/helplines | Emergency helpline numbers |
| GET | /api/centres?lat=&lng=&type= | Find legal aid centres |

## ⚙️ Configuration Notes

- **Without any AI key:** Keyword-based legal guides + helpline info; add `GROQ_API_KEY` or `GEMINI_API_KEY` for full AI
- **Without MongoDB:** Chat works fully but history is not persisted
- **Without Google Maps Key:** Shows 8 real Indian legal aid centres as mock data
- **Voice requires Chrome** — Web Speech API is only supported in Chromium browsers

## 📜 Legal Notice

VoiceLegal provides legal awareness and information only. For emergencies:
- NALSA Free Legal Aid: 15100
- Police: 100
- Women's Helpline: 181
