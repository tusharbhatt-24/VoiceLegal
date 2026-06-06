/** Shared Hindi / Hinglish / English detection for chat and voice. */

const HINGLISH_WORDS = new Set([
  'hai', 'hain', 'ho', 'hoga', 'hogi', 'honge', 'tha', 'thi', 'the',
  'kya', 'kaise', 'kaisa', 'kaisi', 'kab', 'kahan', 'kyun', 'kyu', 'kyon',
  'mujhe', 'mujhse', 'mere', 'mera', 'meri', 'hum', 'humne', 'hamara',
  'aap', 'aapka', 'aapki', 'aapko', 'tum', 'tumhe', 'tumhara', 'unka', 'unki', 'unhe',
  'nahi', 'nahin', 'mat', 'na',
  'kar', 'karo', 'karna', 'karni', 'karein', 'karenge', 'kiya', 'ki', 'ke', 'ko', 'ka', 'ki', 'se', 'mein', 'main', 'par', 'pe', 'aur', 'ya', 'lekin', 'agar', 'toh', 'to', 'bhi', 'sirf', 'abhi', 'phir', 'fir',
  'yeh', 'ye', 'woh', 'vo', 'voh', 'koi', 'kuch', 'sab', 'bahut', 'thoda',
  'chahiye', 'chaahiye', 'milega', 'milta', 'milti', 'sakta', 'sakti', 'sakte', 'sakti', 'padega', 'padta',
  'batao', 'bataiye', 'batayein', 'samjhao', 'samjha', 'samjhiye', 'pata', 'lagta', 'lagti',
  'karni', 'dalna', 'dalo', 'daal', 'dena', 'dedo', 'lena', 'lo', 'jaana', 'jao', 'aana', 'aao',
  'madad', 'sahayata', 'kanoon', 'kanuni', 'vakil', 'nyay', 'adalat', 'court',
  'shikayat', 'aavedan', 'form', 'bharna', 'file', 'karna',
  'ghar', 'ghareli', 'pati', 'patni', 'biwi', 'bhai', 'behen', 'beta', 'beti',
  'police', 'thanedaar', 'firs', 'fir', 'case', 'dhara', 'section',
  'hinsa', 'attyachar', 'cheating', 'dhokha', 'paisa', 'rupaye', 'salary', 'vetan',
  'sarkar', 'sarkari', 'office', 'karmchari', 'naukri', 'naukari',
]);

/**
 * @returns {'hi' | 'hinglish' | 'en'}
 */
export function detectInputLanguage(text) {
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

/** BCP-47 tag for Web Speech API recognition. */
export function getSpeechRecognitionLang(uiLang) {
  if (uiLang === 'hi') return 'hi-IN';
  // en-IN handles English + Roman Hinglish well in Chrome
  return 'en-IN';
}

/** BCP-47 tag for text-to-speech from detected message language. */
export function getTTSLang(messageLang) {
  if (messageLang === 'hi') return 'hi-IN';
  return 'en-IN';
}

export function languageLabel(lang, uiT) {
  if (lang === 'hi') return uiT('Hindi', 'हिंदी');
  if (lang === 'hinglish') return uiT('Hinglish', 'हिंग्लिश');
  return uiT('English', 'अंग्रेजी');
}
