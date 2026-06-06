require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const chatRoutes = require('./routes/chat');
const centresRoutes = require('./routes/centres');
const legalRoutes = require('./routes/legal');

const app = express();
const PORT = process.env.PORT || 3001;

const isConfiguredMongoUri = (uri) => {
  if (!uri || typeof uri !== 'string') return false;
  const trimmed = uri.trim();
  if (!trimmed.startsWith('mongodb')) return false;
  if (/<[^>]+>/.test(trimmed)) return false;
  if (/xxxxx|your_|placeholder|example\.com/i.test(trimmed)) return false;
  return true;
};

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'DELETE'],
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/chat', chatRoutes);
app.use('/api/centres', centresRoutes);
app.use('/api/legal', legalRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// ─── MongoDB + Start ──────────────────────────────────────────────────────────
const { resolveProvider, providerLabel } = require('./lib/ai');

const startServer = async () => {
  try {
    const aiProvider = await resolveProvider();
    console.log(`🤖 AI provider: ${providerLabel(aiProvider)}`);

    const mongoUri = process.env.MONGODB_URI;
    if (isConfiguredMongoUri(mongoUri)) {
      await mongoose.connect(mongoUri);
      console.log('✅ Connected to MongoDB');
    } else if (mongoUri) {
      console.log('⚠️  MONGODB_URI looks like a placeholder — skipping DB (chat history won’t persist)');
    } else {
      console.log('⚠️  No MONGODB_URI — running without database persistence');
    }

    app.listen(PORT, () => {
      console.log(`🚀 VoiceLegal server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    // Still start server even if MongoDB fails
    app.listen(PORT, () => {
      console.log(`🚀 VoiceLegal server running on http://localhost:${PORT} (no DB)`);
    });
  }
};

startServer();
