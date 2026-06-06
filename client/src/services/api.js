import axios from 'axios';

const API_BASE = '/api';

// ─── Chat ─────────────────────────────────────────────────────────────────────
export const streamChat = async ({ message, sessionId, language, history, onDelta, onDone, onError }) => {
  try {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, sessionId, language, history }),
    });

    if (!response.ok) throw new Error(`HTTP error ${response.status}`);

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.error) { onError?.(parsed.error); return; }
            if (parsed.delta) {
              fullText += parsed.delta;
              onDelta?.(parsed.delta, fullText);
            }
            if (parsed.done) { onDone?.(parsed.fullText || fullText); }
          } catch { /* ignore parse errors */ }
        }
      }
    }
  } catch (err) {
    onError?.(err.message);
  }
};

export const getChatHistory = (sessionId) =>
  axios.get(`${API_BASE}/chat/history/${sessionId}`).then(r => r.data);

// ─── Legal ────────────────────────────────────────────────────────────────────
export const getLegalCategories = () =>
  axios.get(`${API_BASE}/legal/categories`).then(r => r.data);

export const getHelplines = () =>
  axios.get(`${API_BASE}/legal/helplines`).then(r => r.data);

// ─── Centres ─────────────────────────────────────────────────────────────────
export const getLegalCentres = (params = {}) =>
  axios.get(`${API_BASE}/centres`, { params }).then(r => r.data);
