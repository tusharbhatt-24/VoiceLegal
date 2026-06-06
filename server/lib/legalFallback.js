/** Keyword-based legal guidance when no AI API key is configured. */

const TOPICS = [
  {
    keys: ['rti', 'right to information', 'सूचना का अधिकार', 'pio', 'file karni', 'file karna', 'kaise file'],
    en: `**Right to Information (RTI) Act, 2005**

You can request information from any public authority in India.

**How to file RTI:**
1. Write an application to the Public Information Officer (PIO) of the department
2. Pay ₹10 fee (many states accept online payment)
3. PIO must reply within **30 days** (48 hours if life/liberty involved)

**If refused:** First appeal to senior officer within 30 days, then second appeal to State/Central Information Commission.

**Online:** [rtionline.gov.in](https://rtionline.gov.in)

**Free legal aid:** NALSA **15100**

*This is for awareness only — consult a qualified lawyer for legal advice.*`,
    hi: `**सूचना का अधिकार (RTI) अधिनियम, 2005**

आप भारत में किसी भी सार्वजनिक प्राधिकरण से सूचना मांग सकते हैं।

**RTI कैसे दाखिल करें:**
1. विभाग के जन सूचना अधिकारी (PIO) को आवेदन लिखें
2. ₹10 शुल्क (कई राज्य ऑनलाइन भुगतान स्वीकार करते हैं)
3. PIO को **30 दिनों** में जवाब देना होगा

**अस्वीकृति पर:** 30 दिन में वरिष्ठ अधिकारी के पास प्रथम अपील, फिर सूचना आयोग में द्वितीय अपील।

**मुफ्त विधिक सहायता:** NALSA **15100**

*यह केवल जागरूकता के लिए है — कानूनी सलाह के लिए योग्य वकील से परामर्श करें।*`,
    hinglish: `**RTI (Right to Information) Act, 2005**

Aap India mein kisi bhi sarkari department se information maang sakte ho.

**RTI file kaise karein:**
1. Department ke PIO (Public Information Officer) ko application likho
2. ₹10 fee do (kai states online payment leti hain)
3. PIO ko **30 din** mein jawab dena hota hai

**Agar mana karein:** 30 din mein senior officer ke paas first appeal, phir Information Commission.

**Online:** rtionline.gov.in

**Free legal aid:** NALSA **15100** par call karo

*Yeh sirf awareness ke liye hai — legal advice ke liye qualified lawyer se baat karo.*`,
  },
  {
    keys: ['domestic violence', 'dv act', 'घरेलू हिंसा', 'protection order', 'gharelu', 'pati', 'pati'],
    en: `**Protection of Women from Domestic Violence Act, 2005**

You can seek **protection, residence, and monetary orders** from a Magistrate.

**Steps:**
1. File complaint at nearest police station or Magistrate court
2. Protection Officer can help (contact District Legal Services Authority)
3. **Women Helpline: 181** | Police: **100**

**One Stop Centres (Sakhi)** provide shelter, legal aid, and counselling.

**Free legal aid:** NALSA **15100**

*This is for awareness only — consult a qualified lawyer for legal advice.*`,
    hi: `**घरेलू हिंसा से महिलाओं का संरक्षण अधिनियम, 2005**

आप मजिस्ट्रेट से **संरक्षण, निवास और आर्थिक आदेश** प्राप्त कर सकती हैं।

**कदम:**
1. निकटतम थाना या मजिस्ट्रेट न्यायालय में शिकायत दर्ज करें
2. संरक्षण अधिकारी सहायता कर सकता है
3. **महिला हेल्पलाइन: 181** | पुलिस: **100**

**मुफ्त विधिक सहायता:** NALSA **15100**

*यह केवल जागरूकता के लिए है — कानूनी सलाह के लिए योग्य वकील से परामर्श करें।*`,
  },
  {
    keys: ['consumer', 'defective', 'उपभोक्ता', 'complaint', 'forum'],
    en: `**Consumer Protection Act, 2019**

File complaints for defective goods or deficient services.

**Where to complain:**
- District Consumer Commission (claims up to ₹1 crore)
- National portal: **consumerhelpline.gov.in**
- Helpline: **1800-11-4000**

Keep bills, warranty cards, and written complaints to the seller.

**Free legal aid:** NALSA **15100** for eligible persons

*This is for awareness only — consult a qualified lawyer for legal advice.*`,
    hi: `**उपभोक्ता संरक्षण अधिनियम, 2019**

दोषपूर्ण सामान या खराब सेवाओं के लिए शिकायत दर्ज करें।

**कहाँ शिकायत करें:**
- जिला उपभोक्ता आयोग
- पोर्टल: **consumerhelpline.gov.in**
- हेल्पलाइन: **1800-11-4000**

*यह केवल जागरूकता के लिए है — कानूनी सलाह के लिए योग्य वकील से परामर्श करें।*`,
  },
  {
    keys: ['nalsa', 'legal aid', 'free lawyer', 'विधिक सहायता', '15100'],
    en: `**Free Legal Aid in India (NALSA)**

Under the Legal Services Authorities Act, eligible persons get **free legal aid** including:
- Women and children
- SC/ST members
- Victims of trafficking, disaster, disability
- Industrial workmen
- Persons in custody

**Call NALSA: 15100** (toll-free)
Visit your **District Legal Services Authority** at the district court.

*This is for awareness only — consult a qualified lawyer for legal advice.*`,
    hi: `**भारत में मुफ्त विधिक सहायता (NALSA)**

पात्र व्यक्तियों को **मुफ्त वकील** मिलती है — महिलाएं, बच्चे, SC/ST, अपाहिज, हिरासत में व्यक्ति आदि।

**NALSA कॉल करें: 15100**
अपने **जिला विधिक सेवा प्राधिकरण** में जाएं।

*यह केवल जागरूकता के लिए है — कानूनी सलाह के लिए योग्य वकील से परामर्श करें।*`,
  },
  {
    keys: ['fundamental', 'constitution', 'article', 'मौलिक', 'संविधान'],
    en: `**Fundamental Rights (Indian Constitution, Part III)**

Key rights include:
- **Art. 14–18:** Right to Equality
- **Art. 19–22:** Right to Freedom (speech, movement, profession)
- **Art. 23–24:** Against exploitation & child labour
- **Art. 32:** Constitutional remedies (Supreme Court)

Violations can be challenged in High Court or Supreme Court.

**Free legal aid:** NALSA **15100**

*This is for awareness only — consult a qualified lawyer for legal advice.*`,
    hi: `**मौलिक अधिकार (भारतीय संविधान, भाग III)**

मुख्य अधिकार:
- **अनुच्छेद 14–18:** समानता का अधिकार
- **अनुच्छेद 19–22:** स्वतंत्रता का अधिकार
- **अनुच्छेद 32:** संवैधानिक उपचार (सर्वोच्च न्यायालय)

**मुफ्त विधिक सहायता:** NALSA **15100**

*यह केवल जागरूकता के लिए है — कानूनी सलाह के लिए योग्य वकील से परामर्श करें।*`,
  },
];

const DEFAULT = {
  en: `**VoiceLegal — Legal Awareness Assistant**

I can help with Indian law topics such as RTI, domestic violence, consumer rights, labour laws, property, and fundamental rights.

**Try asking about:** "How do I file RTI?", "domestic violence protection", or "free legal aid NALSA"

**Emergency helplines:**
- Police: **100** | Women: **181** | NALSA Legal Aid: **15100** | Cyber: **1930**

**Enable full AI answers:** Add one API key to \`server/.env\` (see README) — **Groq** (free), **Gemini** (free tier), **OpenAI**, **GitHub Models**, or run **Ollama** locally.

*This is for awareness only — consult a qualified lawyer for legal advice.*`,
  hi: `**VoiceLegal — कानूनी जागरूकता सहायक**

RTI, घरेलू हिंसा, उपभोक्ता अधिकार, श्रम कानून और मौलिक अधिकारों पर मदद कर सकता हूँ।

**आपात हेल्पलाइन:**
- पुलिस: **100** | महिला: **181** | NALSA: **15100**

**पूर्ण AI उत्तर:** \`server/.env\` में API कुंजी जोड़ें (README देखें)।

*यह केवल जागरूकता के लिए है — कानूनी सलाह के लिए योग्य वकील से परामर्श करें।*`,
};

DEFAULT.hinglish = `**VoiceLegal — Legal Awareness Assistant**

Main RTI, domestic violence, consumer rights, labour laws aur fundamental rights par help kar sakta hoon.

**Try karo:** "RTI kaise file karein?", "gharelu hinsa mein kya karna chahiye", "free legal aid NALSA"

**Emergency helplines:**
- Police: **100** | Women: **181** | NALSA Legal Aid: **15100** | Cyber: **1930**

*Yeh sirf awareness ke liye hai — legal advice ke liye qualified lawyer se baat karo.*`;

function buildFallbackResponse(message, language = 'en') {
  const text = message.toLowerCase();
  for (const topic of TOPICS) {
    if (topic.keys.some((k) => text.includes(k))) {
      if (language === 'hi') return topic.hi;
      if (language === 'hinglish' && topic.hinglish) return topic.hinglish;
      return topic.en;
    }
  }
  if (language === 'hi') return DEFAULT.hi;
  if (language === 'hinglish') return DEFAULT.hinglish;
  return DEFAULT.en;
}

module.exports = { buildFallbackResponse };
