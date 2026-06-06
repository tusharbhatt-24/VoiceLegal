import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Scale, ExternalLink } from 'lucide-react';
import { getLegalCategories } from '../services/api';
import { useLang } from '../context/LangContext';

const CategoryCard = ({ cat, lang, onAsk }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.4 }}
      className="glass"
      style={{ cursor: 'pointer', transition: 'all 0.3s ease', overflow: 'hidden' }}
    >
      <div
        onClick={() => setExpanded(!expanded)}
        style={{ padding: '24px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}
      >
        {/* Icon */}
        <div style={{
          width: '52px', height: '52px', borderRadius: '14px', flexShrink: 0,
          background: `${cat.color}20`,
          border: `1px solid ${cat.color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.5rem',
        }}>
          {cat.icon}
        </div>

        <div style={{ flex: 1 }}>
          <h3 style={{ fontWeight: 700, fontSize: '1.05rem', color: 'white', marginBottom: '6px' }}>
            {lang === 'hi' ? cat.titleHi : cat.title}
          </h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
            {lang === 'hi' ? cat.descriptionHi : cat.description}
          </p>
          {cat.helpline && (
            <a
              href={`tel:${cat.helpline.split(' ')[0]}`}
              onClick={e => e.stopPropagation()}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                marginTop: '8px', padding: '4px 12px',
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.25)',
                borderRadius: '999px', fontSize: '0.75rem',
                color: '#f87171', textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              📞 {cat.helpline}
            </a>
          )}
        </div>

        <div style={{ color: 'var(--color-text-subtle)', flexShrink: 0, paddingTop: '4px' }}>
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>

      {/* Expanded topics */}
      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          style={{
            borderTop: '1px solid rgba(255,255,255,0.06)',
            padding: '16px 24px 20px',
          }}
        >
          <p style={{ fontSize: '0.78rem', color: 'var(--color-text-subtle)', marginBottom: '12px', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
            {lang === 'hi' ? 'विषय' : 'Topics'}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
            {cat.topics.map((topic, i) => (
              <button
                key={i}
                onClick={() => onAsk(lang === 'hi' ? topic.hi : topic.en)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '10px 14px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '10px',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '0.86rem',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = `${cat.color}50`;
                  e.currentTarget.style.color = 'white';
                  e.currentTarget.style.background = `${cat.color}10`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                  e.currentTarget.style.color = 'var(--color-text-muted)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                }}
              >
                <Scale size={14} style={{ color: cat.color, flexShrink: 0 }} />
                {lang === 'hi' ? topic.hi : topic.en}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default function KnowledgeCards({ onAskQuestion }) {
  const { lang, t } = useLang();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLegalCategories()
      .then(data => setCategories(data))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  const handleAsk = (question) => {
    // Scroll to chat and trigger question
    document.getElementById('assistant')?.scrollIntoView({ behavior: 'smooth' });
    onAskQuestion?.(question);
  };

  return (
    <section id="rights" style={{ paddingTop: '80px', paddingBottom: '80px' }}>
      <div className="divider" />
      <div className="section" style={{ paddingTop: '80px' }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: '48px' }}
        >
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '6px 16px',
            background: 'rgba(109,40,217,0.12)',
            border: '1px solid rgba(109,40,217,0.25)',
            borderRadius: '999px', fontSize: '0.8rem',
            fontWeight: 600, color: '#c4b5fd', marginBottom: '16px',
          }}>
            📚 {t('Legal Knowledge Base', 'कानूनी ज्ञान आधार')}
          </span>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 800, color: 'white', letterSpacing: '-1px', marginBottom: '12px' }}>
            {t('Know Your Rights', 'अपने अधिकार जानें')}
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', maxWidth: '500px', margin: '0 auto' }}>
            {t(
              'Click any topic to instantly ask the AI — or explore to understand your rights.',
              'तुरंत AI से पूछने के लिए किसी विषय पर क्लिक करें।'
            )}
          </p>
        </motion.div>

        {loading ? (
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            {[1,2,3,4].map(i => (
              <div key={i} style={{
                flex: '1 1 350px', height: '120px',
                background: 'rgba(255,255,255,0.04)',
                borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)',
                animation: 'pulse 1.5s infinite',
              }} />
            ))}
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '16px',
          }}>
            {categories.map((cat, i) => (
              <CategoryCard key={cat.id} cat={cat} lang={lang} onAsk={handleAsk} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
