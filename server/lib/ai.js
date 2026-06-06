const OpenAI = require('openai');
const { isConfiguredKey } = require('./env');

const OLLAMA_BASE = (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434/v1').replace(/\/$/, '');

let cachedProvider = null;
let cacheCheckedAt = 0;
const CACHE_MS = 30_000;

async function isOllamaAvailable() {
  try {
    const base = OLLAMA_BASE.replace(/\/v1$/, '');
    const res = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(2000) });
    if (!res.ok) return false;
    const data = await res.json();
    return Array.isArray(data.models) && data.models.length > 0;
  } catch {
    return false;
  }
}

async function pickOllamaModel() {
  const base = OLLAMA_BASE.replace(/\/v1$/, '');
  const preferred = (process.env.OLLAMA_MODEL || '').trim();
  if (preferred) return preferred;
  try {
    const res = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(2000) });
    const data = await res.json();
    const names = (data.models || []).map((m) => m.name);
    const pick =
      names.find((n) => /llama3/i.test(n)) ||
      names.find((n) => /mistral|gemma|qwen/i.test(n)) ||
      names[0];
    return pick ? pick.split(':')[0] : 'llama3.2';
  } catch {
    return 'llama3.2';
  }
}

/**
 * Resolve the first configured AI provider (priority order unless AI_PROVIDER is set).
 */
async function resolveProvider(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedProvider && now - cacheCheckedAt < CACHE_MS) {
    return cachedProvider;
  }

  const forced = (process.env.AI_PROVIDER || 'auto').toLowerCase().trim();
  const tryOrder = [];

  const add = (name, fn) => tryOrder.push({ name, fn });

  if (forced !== 'auto') {
    add(forced, () => buildProvider(forced));
  } else {
    add('openai', () => buildProvider('openai'));
    add('groq', () => buildProvider('groq'));
    add('gemini', () => buildProvider('gemini'));
    add('github', () => buildProvider('github'));
    add('ollama', async () => buildProvider('ollama'));
  }

  for (const { name, fn } of tryOrder) {
    const provider = await fn();
    if (provider) {
      cachedProvider = provider;
      cacheCheckedAt = now;
      return provider;
    }
  }

  cachedProvider = null;
  cacheCheckedAt = now;
  return null;
}

async function buildProvider(name) {
  switch (name) {
    case 'openai': {
      const key = process.env.OPENAI_API_KEY;
      if (!isConfiguredKey(key)) return null;
      return {
        id: 'openai',
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        client: new OpenAI({ apiKey: key }),
      };
    }
    case 'groq': {
      const key = process.env.GROQ_API_KEY;
      if (!isConfiguredKey(key)) return null;
      return {
        id: 'groq',
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        client: new OpenAI({
          apiKey: key,
          baseURL: 'https://api.groq.com/openai/v1',
        }),
      };
    }
    case 'github': {
      const key = process.env.GITHUB_TOKEN;
      if (!isConfiguredKey(key)) return null;
      return {
        id: 'github',
        model: process.env.GITHUB_MODEL || 'gpt-4o',
        client: new OpenAI({
          apiKey: key,
          baseURL: 'https://models.inference.ai.azure.com',
        }),
      };
    }
    case 'gemini': {
      const key = process.env.GEMINI_API_KEY;
      if (!isConfiguredKey(key)) return null;
      return {
        id: 'gemini',
        model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
        apiKey: key,
      };
    }
    case 'ollama': {
      if (process.env.OLLAMA_ENABLED === 'false') return null;
      if (!(await isOllamaAvailable())) return null;
      return {
        id: 'ollama',
        model: await pickOllamaModel(),
        client: new OpenAI({
          apiKey: 'ollama',
          baseURL: OLLAMA_BASE,
        }),
      };
    }
    default:
      return null;
  }
}

function messagesToGeminiContents(messages) {
  return messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
}

async function streamGemini(provider, messages, onDelta) {
  const system = messages.find((m) => m.role === 'system');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${provider.model}:streamGenerateContent?alt=sse&key=${provider.apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: messagesToGeminiContents(messages),
      systemInstruction: system
        ? { parts: [{ text: system.content }] }
        : undefined,
      generationConfig: {
        maxOutputTokens: 1024,
        temperature: 0.7,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API ${res.status}: ${errText.slice(0, 200)}`);
  }

  let fullText = '';
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      try {
        const json = JSON.parse(line.slice(6));
        const parts = json.candidates?.[0]?.content?.parts || [];
        for (const part of parts) {
          if (part.text) {
            fullText += part.text;
            onDelta(part.text, fullText);
          }
        }
      } catch {
        /* skip malformed SSE chunks */
      }
    }
  }

  return fullText;
}

async function streamOpenAICompatible(provider, messages, onDelta) {
  const stream = await provider.client.chat.completions.create({
    model: provider.model,
    messages,
    stream: true,
    max_tokens: 1024,
    temperature: 0.7,
  });

  let fullText = '';
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content || '';
    if (delta) {
      fullText += delta;
      onDelta(delta, fullText);
    }
  }
  return fullText;
}

/**
 * Stream a chat completion; calls onDelta(delta, fullText) for each chunk.
 */
async function streamChatCompletion(messages, onDelta) {
  const provider = await resolveProvider(true);
  if (!provider) {
    throw new Error('NO_PROVIDER');
  }

  if (provider.id === 'gemini') {
    return streamGemini(provider, messages, onDelta);
  }
  return streamOpenAICompatible(provider, messages, onDelta);
}

function providerLabel(provider) {
  if (!provider) return 'none (demo mode)';
  return `${provider.id} (${provider.model})`;
}

module.exports = {
  resolveProvider,
  streamChatCompletion,
  providerLabel,
  isConfiguredKey,
};
