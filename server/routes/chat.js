const express = require('express');
const router = express.Router();
const Conversation = require('../models/Conversation');
const { resolveProvider, streamChatCompletion } = require('../lib/ai');
const { buildFallbackResponse } = require('../lib/legalFallback');
const { resolveResponseLanguage, getLanguageInstruction } = require('../lib/language');

// ─── Indian Legal System Prompt ───────────────────────────────────────────────
const SYSTEM_PROMPT = `You are VoiceLegal, an expert AI assistant specializing in Indian law and legal awareness. Your mission is to make Indian law accessible to every citizen.

You have deep knowledge of:
- Indian Penal Code (IPC) and its provisions
- Code of Criminal Procedure (CrPC)
- Code of Civil Procedure (CPC)
- Right to Information Act (RTI), 2005
- Protection of Women from Domestic Violence Act, 2005
- Consumer Protection Act, 2019
- Labour laws: Minimum Wages Act, Payment of Wages Act, Factories Act
- Indian Constitution — Fundamental Rights (Articles 12-35)
- Scheduled Castes and Scheduled Tribes (Prevention of Atrocities) Act
- POCSO Act, 2012
- Property laws, land acquisition, tenant rights
- Legal Aid Services Authority Act, NALSA free legal aid

Response Guidelines:
1. Match the user's language exactly: English, Hindi (Devanagari), or Hinglish (Hindi+English in Roman script)
2. For Hinglish input (e.g. "mujhe RTI file karni hai"), reply in Hinglish — not pure English or Devanagari
3. Use simple, everyday language — not legal jargon
4. Structure responses clearly with relevant sections/acts cited
5. Always mention free legal aid options from NALSA (National Legal Services Authority) when relevant
6. Add a disclaimer: "This is for awareness only — consult a qualified lawyer for legal advice"
7. Be empathetic — many users may be in difficult situations
8. Mention emergency helpline numbers when relevant (Police: 100, Women: 1091, Legal Aid: 15100)

Format your response with:
- A clear direct answer first
- Relevant law/act cited (with section numbers when possible)
- What steps the user can take
- Available free legal resources`;

async function streamText(res, text) {
  const words = text.split(' ');
  for (const word of words) {
    res.write(`data: ${JSON.stringify({ delta: word + ' ' })}\n\n`);
    await new Promise((r) => setTimeout(r, 20));
  }
  res.write(`data: ${JSON.stringify({ done: true, fullText: text })}\n\n`);
  res.end();
}

// ─── POST /api/chat (streaming) ───────────────────────────────────────────────
router.post('/', async (req, res) => {
  const { message, sessionId, language = 'en', history = [] } = req.body;

  if (!message || message.trim() === '') {
    return res.status(400).json({ error: 'Message is required' });
  }

  const responseLang = resolveResponseLanguage(language, message);
  console.log(`[Lang Debug] UI requested: ${language}, Message: "${message}", Resolved to: ${responseLang}`);
  
  let finalMessageContent = message;
  if (responseLang === 'hinglish') {
    finalMessageContent = `[CRITICAL INSTRUCTION: You MUST reply ENTIRELY in Hinglish (Hindi language written in the English alphabet, e.g. "Aap kaise ho?"). DO NOT use Devanagari script. DO NOT use pure English. Match this exact style.]\n\n` + message;
  } else if (responseLang === 'hi') {
    finalMessageContent = `[CRITICAL INSTRUCTION: You MUST reply ENTIRELY in Hindi using Devanagari script.]\n\n` + message;
  }

  const messages = [
    {
      role: 'system',
      content: `${SYSTEM_PROMPT}\n\n${getLanguageInstruction(responseLang)}`,
    },
    ...history.slice(-10),
    { role: 'user', content: finalMessageContent },
  ];

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const provider = await resolveProvider();

  if (!provider) {
    const responseText = buildFallbackResponse(message, responseLang);
    return streamText(res, responseText);
  }

  try {
    const fullText = await streamChatCompletion(messages, (delta) => {
      res.write(`data: ${JSON.stringify({ delta })}\n\n`);
    });

    res.write(`data: ${JSON.stringify({ done: true, fullText })}\n\n`);
    res.end();

    if (sessionId && fullText) {
      try {
        let convo = await Conversation.findOne({ sessionId });
        if (!convo) convo = new Conversation({ sessionId, messages: [] });
        convo.messages.push({ role: 'user', content: message, language });
        convo.messages.push({ role: 'assistant', content: fullText, language });
        await convo.save();
      } catch (dbErr) {
        console.warn('DB save failed (non-critical):', dbErr.message);
      }
    }
  } catch (err) {
    if (err.message === 'NO_PROVIDER') {
      const responseText = buildFallbackResponse(message, responseLang);
      return streamText(res, responseText);
    }

    console.error(`AI error (${provider.id}):`, err.message);

    // Invalid/expired key — fall back to helpful content instead of a bare error
    if (/401|403|invalid.*key|bad credentials|api key/i.test(err.message)) {
      const hint =
        language === 'hi'
          ? `\n\n⚠️ API कुंजी अमान्य है। server/.env में सही कुंजी डालें (README देखें)।`
          : `\n\n⚠️ API key rejected. Update \`server/.env\` with a valid key (see README).`;
      return streamText(res, buildFallbackResponse(message, responseLang) + hint);
    }

    res.write(`data: ${JSON.stringify({ error: 'AI service error: ' + err.message })}\n\n`);
    res.end();
  }
});

// ─── GET /api/chat/history/:sessionId ────────────────────────────────────────
router.get('/history/:sessionId', async (req, res) => {
  try {
    const convo = await Conversation.findOne({ sessionId: req.params.sessionId });
    res.json(convo ? convo.messages : []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
