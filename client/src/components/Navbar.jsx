import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scale, Menu, X, Globe } from 'lucide-react';
import { useLang } from '../context/LangContext';

const NAV_LINKS = [
  { href: '#assistant', en: 'AI Assistant', hi: 'AI सहायक' },
  { href: '#rights', en: 'Know Your Rights', hi: 'अपने अधिकार जानें' },
  { href: '#centres', en: 'Legal Aid', hi: 'विधिक सहायता' },
  { href: '#helplines', en: 'Helplines', hi: 'हेल्पलाइन' },
];

export default function Navbar() {
  const { lang, toggle, t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: '0 24px',
          transition: 'all 0.3s ease',
          background: scrolled
            ? 'rgba(8, 8, 18, 0.9)'
            : 'transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : 'none',
        }}
      >
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '72px',
        }}>
          {/* Logo */}
          <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{
              width: '40px', height: '40px',
              background: 'linear-gradient(135deg, #6d28d9, #f59e0b)',
              borderRadius: '10px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 20px rgba(109,40,217,0.4)',
            }}>
              <Scale size={22} color="white" strokeWidth={2.5} />
            </div>
            <div>
              <span style={{
                fontSize: '1.3rem', fontWeight: 800, color: 'white', letterSpacing: '-0.5px',
              }}>Voice<span className="gradient-text-saffron">Legal</span></span>
              <p style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', margin: 0, letterSpacing: '0.5px' }}>
                {t('Know Your Rights', 'अपने अधिकार जानें')}
              </p>
            </div>
          </a>

          {/* Desktop Nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} className="hidden-mobile">
            {NAV_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                style={{
                  color: 'var(--color-text-muted)',
                  textDecoration: 'none',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => { e.target.style.color = 'white'; e.target.style.background = 'rgba(255,255,255,0.06)'; }}
                onMouseLeave={e => { e.target.style.color = 'var(--color-text-muted)'; e.target.style.background = 'transparent'; }}
              >
                {lang === 'hi' ? link.hi : link.en}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Language toggle */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={toggle}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '999px',
                color: 'var(--color-text-muted)',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: 600,
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-primary)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
            >
              <Globe size={15} />
              <span>{lang === 'en' ? 'हिंदी' : 'English'}</span>
            </motion.button>

            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              href="#assistant"
              className="btn-primary hidden-mobile"
              style={{ padding: '9px 20px', fontSize: '0.88rem' }}
            >
              {t('Ask a Question', 'प्रश्न पूछें')}
            </motion.a>

            {/* Mobile Menu */}
            <button
              className="show-mobile"
              onClick={() => setMenuOpen(!menuOpen)}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '8px',
                color: 'white',
                cursor: 'pointer',
                display: 'none',
              }}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{
              position: 'fixed',
              top: '72px', left: 0, right: 0,
              zIndex: 99,
              background: 'rgba(8, 8, 18, 0.97)',
              backdropFilter: 'blur(20px)',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              padding: '16px 24px 24px',
            }}
          >
            {NAV_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                style={{
                  display: 'block',
                  color: 'var(--color-text-muted)',
                  textDecoration: 'none',
                  padding: '14px 0',
                  fontSize: '1rem',
                  fontWeight: 500,
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                }}
              >
                {lang === 'hi' ? link.hi : link.en}
              </a>
            ))}
            <a href="#assistant" onClick={() => setMenuOpen(false)} className="btn-primary" style={{ marginTop: '16px', width: '100%', justifyContent: 'center' }}>
              {t('Ask a Question', 'प्रश्न पूछें')}
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 768px) {
          .hidden-mobile { display: none !important; }
          .show-mobile { display: flex !important; }
        }
      `}</style>
    </>
  );
}
