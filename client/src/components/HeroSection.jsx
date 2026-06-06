import { motion } from 'framer-motion';
import { Mic, Shield, MapPin, BookOpen, ArrowDown } from 'lucide-react';
import { useLang } from '../context/LangContext';

const FEATURES = [
  { icon: <Mic size={18} />, en: 'Hindi, Hinglish & English', hi: 'हिंदी, हिंग्लिश और अंग्रेजी' },
  { icon: <Shield size={18} />, en: 'GPT-4o AI Legal Guidance', hi: 'GPT-4o AI कानूनी मार्गदर्शन' },
  { icon: <MapPin size={18} />, en: 'Nearest Legal Aid Centres', hi: 'निकटतम विधिक सहायता केन्द्र' },
  { icon: <BookOpen size={18} />, en: 'Know Your Rights', hi: 'अपने अधिकार जानें' },
];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export default function HeroSection() {
  const { lang, t } = useLang();

  return (
    <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', paddingTop: '80px' }}>
      <div className="section" style={{ width: '100%', paddingTop: '60px', paddingBottom: '60px' }}>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}
        >
          {/* Badge */}
          <motion.div variants={itemVariants} style={{ marginBottom: '28px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 20px',
              background: 'rgba(109, 40, 217, 0.15)',
              border: '1px solid rgba(109, 40, 217, 0.3)',
              borderRadius: '999px',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#c4b5fd',
              letterSpacing: '0.5px',
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 8px #10b981' }}></span>
              {t('AI-Powered · Free · For Every Indian Citizen', 'AI-संचालित · निःशुल्क · हर भारतीय नागरिक के लिए')}
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={itemVariants}
            style={{
              fontSize: 'clamp(2.8rem, 6vw, 4.5rem)',
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: '-2px',
              marginBottom: '24px',
              color: 'white',
            }}
          >
            {t(
              <>Know Your <span className="gradient-text">Legal Rights</span><br />in India</>,
              <>अपने <span className="gradient-text">कानूनी अधिकार</span><br />जानें भारत में</>
            )}
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={itemVariants}
            style={{
              fontSize: 'clamp(1rem, 2.5vw, 1.2rem)',
              color: 'var(--color-text-muted)',
              lineHeight: 1.8,
              marginBottom: '40px',
              maxWidth: '600px',
              margin: '0 auto 40px',
            }}
          >
            {t(
              'Ask in Hindi, Hinglish, or English — type or speak. Get instant AI-powered legal guidance. Free, confidential, and always available.',
              'हिंदी, हिंग्लिश या अंग्रेजी में लिखें या बोलें। तत्काल AI कानूनी मार्गदर्शन। निःशुल्क, गोपनीय और हमेशा उपलब्ध।'
            )}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '60px' }}
          >
            <motion.a
              href="#assistant"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary"
              style={{ padding: '14px 32px', fontSize: '1rem' }}
            >
              <Mic size={18} />
              {t('Ask with Voice', 'आवाज़ से पूछें')}
            </motion.a>
            <motion.a
              href="#rights"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="btn-ghost"
              style={{ padding: '14px 28px', fontSize: '1rem' }}
            >
              <BookOpen size={18} />
              {t('Know Your Rights', 'अधिकार जानें')}
            </motion.a>
          </motion.div>

          {/* Feature pills */}
          <motion.div
            variants={itemVariants}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', marginBottom: '60px' }}
          >
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.05 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '8px 16px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '999px',
                  fontSize: '0.82rem',
                  color: 'var(--color-text-muted)',
                  transition: 'all 0.2s',
                }}
              >
                <span style={{ color: 'var(--color-primary-light)' }}>{f.icon}</span>
                {lang === 'hi' ? f.hi : f.en}
              </motion.div>
            ))}
          </motion.div>

          {/* Helpline Banner */}
          <motion.div
            variants={itemVariants}
            style={{
              background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(109,40,217,0.1))',
              border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: '16px',
              padding: '20px 28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              flexWrap: 'wrap',
              textAlign: 'left',
              marginBottom: '48px',
            }}
          >
            <div>
              <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-accent)', marginBottom: '4px' }}>
                🆘 {t('Emergency Legal Aid', 'आपातकालीन विधिक सहायता')}
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                {t('NALSA Free Legal Aid — available 24/7 across India', 'NALSA निःशुल्क विधिक सहायता — 24/7 पूरे भारत में')}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {[
                { label: 'NALSA', num: '15100' },
                { label: t('Police', 'पुलिस'), num: '100' },
                { label: t('Women', 'महिला'), num: '181' },
              ].map(h => (
                <a
                  key={h.num}
                  href={`tel:${h.num}`}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    padding: '10px 18px',
                    background: 'rgba(245,158,11,0.12)',
                    border: '1px solid rgba(245,158,11,0.3)',
                    borderRadius: '10px',
                    textDecoration: 'none',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,158,11,0.25)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(245,158,11,0.12)'}
                >
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-accent)' }}>{h.num}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{h.label}</span>
                </a>
              ))}
            </div>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            style={{ display: 'flex', justifyContent: 'center', color: 'var(--color-text-subtle)' }}
          >
            <ArrowDown size={20} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
