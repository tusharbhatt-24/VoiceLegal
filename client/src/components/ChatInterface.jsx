import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Send, Trash2, Volume2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useChat } from '../hooks/useChat';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useLang } from '../context/LangContext';
import { detectInputLanguage, languageLabel } from '../utils/language';

// ─── Waveform when recording ──────────────────────────────────────────────────
const Waveform = ({ active }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', height: '36px' }}>
    {Array.from({ length: 9 }).map((_, i) => (
      <div
        key={i}
        className="wave-bar"
        style={{
          animationDelay: `${i * 0.1}s`,
          animationPlayState: active ? 'running' : 'paused',
          height: active ? undefined : '6px',
          opacity: active ? 1 : 0.3,
        }}
      />
    ))}
  </div>
);

// ─── Typing indicator ─────────────────────────────────────────────────────────
const TypingDots = () => (
  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '4px 0' }}>
    {[0, 1, 2].map(i => (
      <div key={i} className="typing-dot" style={{
        width: '8px', height: '8px', borderRadius: '50%',
        background: 'var(--color-primary-light)',
        animationDelay: `${i * 0.2}s`,
      }} />
    ))}
  </div>
);

// ─── Single Message Bubble ────────────────────────────────────────────────────
const MessageBubble = ({ msg, onSpeak, isSpeaking }) => {
  const isUser = msg.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        marginBottom: '16px',
      }}
    >
      {/* Sender label */}
      <span style={{ fontSize: '0.72rem', color: 'var(--color-text-subtle)', marginBottom: '6px', padding: '0 4px' }}>
        {isUser ? '👤 You' : '⚖️ VoiceLegal AI'}
      </span>

      <div style={{
        maxWidth: '80%',
        padding: isUser ? '12px 18px' : '16px 20px',
        borderRadius: isUser ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
        background: isUser
          ? 'linear-gradient(135deg, #6d28d9, #7c3aed)'
          : 'rgba(255,255,255,0.05)',
        border: isUser ? 'none' : '1px solid rgba(255,255,255,0.08)',
        boxShadow: isUser ? '0 4px 20px rgba(109,40,217,0.3)' : 'none',
        position: 'relative',
      }}>
        {msg.streaming && !msg.content ? (
          <TypingDots />
        ) : isUser ? (
          <p style={{ color: 'white', margin: 0, lineHeight: 1.6, fontSize: '0.95rem' }}>{msg.content}</p>
        ) : (
          <div className="prose-dark" style={{ fontSize: '0.93rem' }}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
            {msg.streaming && <span style={{ display: 'inline-block', width: '2px', height: '1em', background: 'var(--color-accent)', marginLeft: '2px', animation: 'wave 0.7s infinite' }} />}
          </div>
        )}
      </div>

      {/* AI actions */}
      {!isUser && !msg.streaming && msg.content && (
        <div style={{ display: 'flex', gap: '6px', marginTop: '6px', padding: '0 4px' }}>
          <button
            onClick={() => onSpeak(msg.content, msg.language)}
            style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              padding: '4px 10px', fontSize: '0.72rem',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '999px', color: 'var(--color-text-subtle)',
              cursor: 'pointer', transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'white'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-subtle)'}
          >
            <Volume2 size={12} />
            Listen
          </button>
        </div>
      )}
    </motion.div>
  );
};

// ─── Suggested Questions ──────────────────────────────────────────────────────
const SUGGESTIONS = {
  en: [
    'What are my fundamental rights under the Indian Constitution?',
    'How do I file an RTI application?',
    'What should I do if I face domestic violence?',
    'How do I complain about a defective product?',
  ],
  hi: [
    'भारतीय संविधान के तहत मेरे मौलिक अधिकार क्या हैं?',
    'RTI आवेदन कैसे दाखिल करें?',
    'घरेलू हिंसा का सामना करने पर क्या करें?',
    'दोषपूर्ण उत्पाद की शिकायत कैसे करें?',
  ],
  hinglish: [
    'Mujhe RTI file karni hai, kaise karun?',
    'Ghar mein domestic violence ho rahi hai, kya karun?',
    'NALSA se free legal aid kaise milegi?',
    'Defective product ki complaint kahan karein?',
  ],
};

// ─── Main Chat + Voice Component ─────────────────────────────────────────────
export default function ChatInterface({ pendingQuestion, onPendingConsumed }) {
  const { lang, t } = useLang();
  const { messages, isStreaming, sendMessage, clearMessages } = useChat();
  const [inputText, setInputText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const {
    isListening,
    transcript,
    interimTranscript,
    error: speechError,
    detectedLang,
    isSupported,
    startListening,
    stopListening,
    speak,
    clearTranscript,
  } = useSpeechRecognition();

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Voice: auto-send when done; text mode: fill input
  useEffect(() => {
    if (!transcript) return;
    const detected = detectInputLanguage(transcript);
    if (voiceMode && !isStreaming) {
      sendMessage(transcript, detected);
      setInputText('');
    } else {
      setInputText(transcript);
    }
    clearTranscript();
  }, [transcript, voiceMode, isStreaming, sendMessage, clearTranscript]);

  // Handle incoming question from KnowledgeCards
  useEffect(() => {
    if (pendingQuestion && !isStreaming) {
      sendMessage(pendingQuestion, detectInputLanguage(pendingQuestion));
      onPendingConsumed?.();
    }
  }, [pendingQuestion]);

  const handleSend = () => {
    const text = inputText.trim();
    if (!text || isStreaming) return;
    sendMessage(text, detectInputLanguage(text));
    setInputText('');
  };

  const activeSuggestions =
    lang === 'hi'
      ? SUGGESTIONS.hi
      : [...SUGGESTIONS.en.slice(0, 2), ...SUGGESTIONS.hinglish.slice(0, 2)];

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening(lang);
    }
  };

  const handleSpeak = (text, msgLang) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      speak(text, msgLang || lang);
      setIsSpeaking(true);
      // Auto-reset after estimated duration
      setTimeout(() => setIsSpeaking(false), text.length * 50);
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <section id="assistant" style={{ paddingTop: '100px', paddingBottom: '60px' }}>
      <div className="section" style={{ padding: '0 24px' }}>
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '40px' }}
        >
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '6px 16px',
            background: 'rgba(245,158,11,0.12)',
            border: '1px solid rgba(245,158,11,0.25)',
            borderRadius: '999px',
            fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-accent)',
            marginBottom: '16px',
          }}>
            <Sparkles size={14} />
            {t('Powered by GPT-4o', 'GPT-4o द्वारा संचालित')}
          </span>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', fontWeight: 800, color: 'white', marginBottom: '12px', letterSpacing: '-1px' }}>
            {t('AI Legal Assistant', 'AI कानूनी सहायक')}
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', maxWidth: '520px', margin: '0 auto' }}>
            {t(
              'Ask in English, Hindi (देवनागरी), or Hinglish — type or speak.',
              'अंग्रेजी, हिंदी या हिंग्लिश में लिखें या बोलें।'
            )}
          </p>
        </motion.div>

        {/* Chat container */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="glass"
          style={{
            maxWidth: '820px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            height: '620px',
            overflow: 'hidden',
          }}
        >
          {/* Chat header */}
          <div style={{
            padding: '16px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '36px', height: '36px',
                background: 'linear-gradient(135deg, #6d28d9, #7c3aed)',
                borderRadius: '10px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Sparkles size={18} color="white" />
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: '0.95rem', color: 'white', margin: 0 }}>VoiceLegal AI</p>
                <p style={{ fontSize: '0.72rem', color: 'var(--color-success)', margin: 0, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--color-success)', display: 'inline-block' }}></span>
                  {t('Online · GPT-4o', 'ऑनलाइन · GPT-4o')}
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setVoiceMode(!voiceMode)}
                title={t('Toggle voice mode', 'आवाज़ मोड')}
                style={{
                  padding: '7px',
                  background: voiceMode ? 'rgba(109,40,217,0.3)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${voiceMode ? 'rgba(109,40,217,0.5)' : 'rgba(255,255,255,0.08)'}`,
                  borderRadius: '8px', color: voiceMode ? '#c4b5fd' : 'var(--color-text-subtle)',
                  cursor: 'pointer', transition: 'all 0.2s',
                }}
              >
                <Mic size={16} />
              </button>
              {messages.length > 0 && (
                <button
                  onClick={clearMessages}
                  title={t('Clear chat', 'चैट साफ करें')}
                  style={{
                    padding: '7px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '8px', color: 'var(--color-text-subtle)',
                    cursor: 'pointer', transition: 'all 0.2s',
                  }}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>

          {/* Messages area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
            {isEmpty ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '24px' }}>
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  style={{
                    width: '80px', height: '80px',
                    background: 'linear-gradient(135deg, rgba(109,40,217,0.2), rgba(245,158,11,0.1))',
                    border: '1px solid rgba(109,40,217,0.3)',
                    borderRadius: '24px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <Sparkles size={36} color="#a78bfa" />
                </motion.div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'white', marginBottom: '6px' }}>
                    {t('Ask me anything about Indian law', 'भारतीय कानून के बारे में कुछ भी पूछें')}
                  </p>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>
                    {t('Try a suggested question below, or type/speak your own', 'नीचे सुझाया गया प्रश्न आज़माएं, या अपना टाइप/बोलें')}
                  </p>
                </div>
                {/* Suggestion chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', maxWidth: '500px' }}>
                  {activeSuggestions.slice(0, 4).map((s, i) => (
                    <motion.button
                      key={i}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => sendMessage(s, detectInputLanguage(s))}
                      style={{
                        padding: '8px 14px',
                        background: 'rgba(109,40,217,0.1)',
                        border: '1px solid rgba(109,40,217,0.25)',
                        borderRadius: '999px',
                        fontSize: '0.8rem', color: '#c4b5fd',
                        cursor: 'pointer', transition: 'all 0.2s',
                        textAlign: 'left',
                      }}
                    >
                      {s}
                    </motion.button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map(msg => (
                  <MessageBubble key={msg.id} msg={msg} onSpeak={handleSpeak} isSpeaking={isSpeaking} />
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Voice recording panel */}
          <AnimatePresence>
            {voiceMode && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                style={{
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                  padding: '14px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  background: 'rgba(109,40,217,0.06)',
                }}
              >
                <motion.button
                  whileTap={{ scale: 0.93 }}
                  onClick={handleVoiceToggle}
                  style={{
                    width: '52px', height: '52px',
                    borderRadius: '50%',
                    background: isListening
                      ? 'linear-gradient(135deg, #ef4444, #dc2626)'
                      : 'linear-gradient(135deg, #6d28d9, #7c3aed)',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: isListening ? '0 0 24px rgba(239,68,68,0.5)' : '0 0 20px rgba(109,40,217,0.4)',
                    position: 'relative',
                    flexShrink: 0,
                  }}
                  className={isListening ? 'recording-ripple' : ''}
                >
                  {isListening ? <MicOff size={22} color="white" /> : <Mic size={22} color="white" />}
                </motion.button>

                <div style={{ flex: 1 }}>
                  {isListening ? (
                    <div>
                      <p style={{ fontSize: '0.8rem', color: '#f87171', fontWeight: 600, marginBottom: '6px' }}>
                        🔴 {t('Listening...', 'सुन रहे हैं...')}
                        {detectedLang && (
                          <span style={{ color: '#c4b5fd', fontWeight: 500, marginLeft: '8px' }}>
                            ({languageLabel(detectedLang, t)})
                          </span>
                        )}
                      </p>
                      <Waveform active={isListening} />
                      {interimTranscript && (
                        <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginTop: '6px', fontStyle: 'italic' }}>
                          {interimTranscript}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', margin: 0 }}>
                        {t(
                          'Tap mic — speak in Hindi, English, or Hinglish (mix)',
                          'माइक दबाएं — हिंदी, अंग्रेजी या हिंग्लिश में बोलें'
                        )}
                      </p>
                      <p style={{ fontSize: '0.72rem', color: 'var(--color-text-subtle)', marginTop: '4px', marginBottom: 0 }}>
                        {t(
                          'Hindi UI → Devanagari voice · English UI → Hinglish-friendly voice',
                          'हिंदी UI → देवनागरी · अंग्रेजी UI → हिंग्लिश के लिए'
                        )}
                      </p>
                      {!isSupported && (
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-error)', marginTop: '4px' }}>
                          ⚠️ {t('Voice not supported. Use Chrome browser.', 'आवाज़ समर्थित नहीं। Chrome ब्राउज़र उपयोग करें।')}
                        </p>
                      )}
                    </div>
                  )}
                  {speechError && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--color-error)', marginTop: '4px' }}>{speechError}</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Text input */}
          <div style={{
            padding: '14px 16px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            gap: '10px',
            alignItems: 'flex-end',
          }}>
            <textarea
              ref={inputRef}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t(
                'Ask in English, Hindi, or Hinglish... (Enter to send)',
                'अंग्रेजी, हिंदी या हिंग्लिश में पूछें... (Enter दबाएं)'
              )}
              rows={1}
              style={{
                flex: 1,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                padding: '12px 16px',
                color: 'white',
                fontSize: '0.92rem',
                resize: 'none',
                outline: 'none',
                fontFamily: detectInputLanguage(inputText) === 'hi'
                  ? 'var(--font-devanagari)'
                  : 'var(--font-sans)',
                lineHeight: 1.5,
                minHeight: '46px',
                maxHeight: '120px',
                overflowY: 'auto',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(109,40,217,0.5)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
            />
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={handleSend}
              disabled={!inputText.trim() || isStreaming}
              style={{
                width: '46px', height: '46px',
                borderRadius: '12px',
                background: !inputText.trim() || isStreaming
                  ? 'rgba(255,255,255,0.05)'
                  : 'linear-gradient(135deg, #6d28d9, #7c3aed)',
                border: 'none',
                cursor: !inputText.trim() || isStreaming ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s',
                flexShrink: 0,
              }}
            >
              <Send size={18} color={!inputText.trim() || isStreaming ? 'var(--color-text-subtle)' : 'white'} />
            </motion.button>
          </div>
        </motion.div>

        {/* Disclaimer */}
        <p style={{
          textAlign: 'center', fontSize: '0.75rem', color: 'var(--color-text-subtle)',
          marginTop: '16px', maxWidth: '600px', margin: '16px auto 0',
        }}>
          ⚠️ {t(
            'VoiceLegal provides legal awareness and information only. For legal advice, consult a qualified lawyer. In emergencies, call 100 (Police) or 15100 (NALSA).',
            'VoiceLegal केवल कानूनी जागरूकता और जानकारी प्रदान करता है। कानूनी सलाह के लिए योग्य वकील से परामर्श करें। आपात स्थिति में 100 (पुलिस) या 15100 (NALSA) पर कॉल करें।'
          )}
        </p>
      </div>
    </section>
  );
}
