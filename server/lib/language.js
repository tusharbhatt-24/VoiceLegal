/** Hindi / Hinglish / English detection (mirrors client/src/utils/language.js). */

const HINGLISH_WORDS = new Set([
  'hai', 'hain', 'ho', 'hoga', 'hogi', 'honge', 'tha', 'thi', 'the',
  'kya', 'kaise', 'kaisa', 'kaisi', 'kab', 'kahan', 'kyun', 'kyu', 'kyon',
  'mujhe', 'mujhse', 'mere', 'mera', 'meri', 'hum', 'humne', 'hamara',
  'aap', 'aapka', 'aapki', 'aapko', 'tum', 'tumhe', 'tumhara', 'unka', 'unki', 'unhe',
  'nahi', 'nahin', 'mat', 'na',
  'kar', 'karo', 'karna', 'karni', 'karein', 'karenge', 'kiya', 'ki', 'ke', 'ko', 'ka', 'se', 'mein', 'main', 'par', 'pe', 'aur', 'ya', 'lekin', 'agar', 'toh', 'to', 'bhi', 'sirf', 'abhi', 'phir', 'fir',
  'yeh', 'ye', 'woh', 'vo', 'voh', 'koi', 'kuch', 'sab', 'bahut', 'thoda',
  'chahiye', 'chaahiye', 'milega', 'milta', 'milti', 'sakta', 'sakti', 'sakte', 'padega', 'padta',
  'batao', 'bataiye', 'batayein', 'samjhao', 'samjha', 'samjhiye', 'pata', 'lagta', 'lagti',
  'karni', 'dalna', 'dalo', 'daal', 'dena', 'dedo', 'lena', 'lo', 'jaana', 'jao', 'aana', 'aao',
  'madad', 'sahayata', 'kanoon', 'kanuni', 'vakil', 'nyay', 'adalat', 'court',
  'shikayat', 'aavedan', 'form', 'bharna', 'file', 'karna',
  'ghar', 'ghareli', 'pati', 'patni', 'biwi', 'bhai', 'behen', 'beta', 'beti',
  'police', 'thanedaar', 'firs', 'fir', 'case', 'dhara', 'section',
  'hinsa', 'attyachar', 'cheating', 'dhokha', 'paisa', 'rupaye', 'salary', 'vetan',
  'sarkar', 'sarkari', 'office', 'karmchari', 'naukri', 'naukari',
]);

function detectInputLanguage(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return 'en';

  const devanagari = (trimmed.match(/[\u0900-\u097F]/g) || []).length;
  const latin = (trimmed.match(/[a-zA-Z]/g) || []).length;
  const total = devanagari + latin;

  if (total > 0 && devanagari / total >= 0.25) return 'hi';

  const words = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);

  if (words.length === 0) return 'en';

  let score = 0;
  for (const word of words) {
    if (HINGLISH_WORDS.has(word)) score += 1;
  }

  const ratio = score / words.length;
  if (score >= 2 && ratio >= 0.12) return 'hinglish';
  if (score >= 1 && words.length <= 6) return 'hinglish';

  return 'en';
}

function resolveResponseLanguage(requestedLang, message) {
  const detected = detectInputLanguage(message);
  
  // Always respect Hinglish if detected, regardless of UI toggle
  if (detected === 'hinglish') return 'hinglish';
  
  // If UI requests Hindi or Devanagari is detected, use Hindi
  if (requestedLang === 'hi' || detected === 'hi') return 'hi';
  
  return 'en';
}

function getLanguageInstruction(lang) {
  switch (lang) {
    case 'hi':
      return `LANGUAGE: The user is writing in Hindi. Respond entirely in Hindi using Devanagari script. Use simple, everyday Hindi — not Sanskritised legal jargon.`;
    case 'hinglish':
      return `CRITICAL LANGUAGE INSTRUCTION: The user asked their question in Hinglish (Hindi written in the English alphabet, e.g. "mujhe case file karna hai"). You MUST respond ENTIRELY in Hinglish. Do NOT use Devanagari script. Do NOT reply in pure English. Reply in the exact same conversational Hinglish style.`;
    default:
      return `LANGUAGE: The user is writing in English. Respond in clear, simple English.`;
  }
}

module.exports = {
  detectInputLanguage,
  resolveResponseLanguage,
  getLanguageInstruction,
};
