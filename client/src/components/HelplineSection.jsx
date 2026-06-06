import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Phone, ExternalLink } from 'lucide-react';
import { getHelplines } from '../services/api';
import { useLang } from '../context/LangContext';

export default function HelplineSection() {
  const { lang, t } = useLang();
  const [helplines, setHelplines] = useState([]);

  useEffect(() => {
    getHelplines().then(setHelplines).catch(() => setHelplines([]));
  }, []);

  return (
    <section id="helplines" style={{ paddingBottom: '80px' }}>
      <div className="divider" />
      <div className="section" style={{ paddingTop: '80px' }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: '40px' }}
        >
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '6px 16px',
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.25)',
            borderRadius: '999px', fontSize: '0.8rem',
            fontWeight: 600, color: '#f87171', marginBottom: '16px',
          }}>
            📞 {t('Emergency Helplines', 'आपातकालीन हेल्पलाइन')}
          </span>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', fontWeight: 800, color: 'white', letterSpacing: '-1px', marginBottom: '10px' }}>
            {t('National Helplines', 'राष्ट्रीय हेल्पलाइन')}
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
            {t('Government helplines available 24/7. Tap to call directly.', 'सरकारी हेल्पलाइन 24/7 उपलब्ध। कॉल करने के लिए टैप करें।')}
          </p>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '16px',
        }}>
          {helplines.map((h, i) => (
            <motion.a
              key={i}
              href={`tel:${h.number}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="glass"
              style={{
                padding: '24px 20px',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <span style={{ fontSize: '2rem' }}>{h.icon}</span>
              <div>
                <p style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--color-accent)', margin: 0, letterSpacing: '-0.5px' }}>
                  {h.number}
                </p>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: 0, marginTop: '2px' }}>
                  {lang === 'hi' ? h.nameHi : h.name}
                </p>
              </div>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '6px 12px',
                background: 'rgba(16,185,129,0.1)',
                border: '1px solid rgba(16,185,129,0.2)',
                borderRadius: '999px', fontSize: '0.75rem',
                color: '#10b981', marginTop: '4px'
              }}>
                <Phone size={12} />
                {t('Call Now', 'अभी कॉल करें')}
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
