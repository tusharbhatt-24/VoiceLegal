import { Scale, ExternalLink } from 'lucide-react';
import { useLang } from '../context/LangContext';

export default function Footer() {
  const { lang, t } = useLang();

  return (
    <footer style={{
      background: 'rgba(8,8,18,0.8)',
      borderTop: '1px solid rgba(255,255,255,0.06)',
      padding: '48px 24px 32px',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '40px',
          marginBottom: '40px',
        }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <div style={{
                width: '36px', height: '36px',
                background: 'linear-gradient(135deg, #6d28d9, #f59e0b)',
                borderRadius: '8px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Scale size={18} color="white" strokeWidth={2.5} />
              </div>
              <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'white' }}>
                Voice<span className="gradient-text-saffron">Legal</span>
              </span>
            </div>
            <p style={{ fontSize: '0.83rem', color: 'var(--color-text-muted)', lineHeight: 1.7, maxWidth: '260px' }}>
              {t(
                'AI-powered Indian legal awareness assistant. Free, bilingual, and always available.',
                'AI-संचालित भारतीय कानूनी जागरूकता सहायक। निःशुल्क, द्विभाषी और हमेशा उपलब्ध।'
              )}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.85rem', color: 'white', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {t('Quick Links', 'त्वरित लिंक')}
            </p>
            {[
              { href: '#assistant', en: 'AI Assistant', hi: 'AI सहायक' },
              { href: '#rights', en: 'Know Your Rights', hi: 'अधिकार जानें' },
              { href: '#centres', en: 'Legal Aid Centres', hi: 'विधिक सहायता केन्द्र' },
              { href: '#helplines', en: 'Helplines', hi: 'हेल्पलाइन' },
            ].map(l => (
              <a key={l.href} href={l.href} style={{
                display: 'block', color: 'var(--color-text-muted)', textDecoration: 'none',
                fontSize: '0.85rem', padding: '5px 0', transition: 'color 0.2s',
              }}
              onMouseEnter={e => e.target.style.color = 'white'}
              onMouseLeave={e => e.target.style.color = 'var(--color-text-muted)'}
              >
                {lang === 'hi' ? l.hi : l.en}
              </a>
            ))}
          </div>

          {/* Legal Resources */}
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.85rem', color: 'white', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {t('Government Portals', 'सरकारी पोर्टल')}
            </p>
            {[
              { href: 'https://nalsa.gov.in', label: 'NALSA' },
              { href: 'https://rtionline.gov.in', label: 'RTI Online' },
              { href: 'https://consumerhelpline.gov.in', label: 'Consumer Helpline' },
              { href: 'https://ecourts.gov.in', label: 'eCourts India' },
              { href: 'https://njdg.ecourts.gov.in', label: 'National Judicial Data Grid' },
            ].map(l => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer"
                style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  color: 'var(--color-text-muted)', textDecoration: 'none',
                  fontSize: '0.85rem', padding: '5px 0', transition: 'color 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.color = 'white'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
              >
                {l.label} <ExternalLink size={11} />
              </a>
            ))}
          </div>

          {/* Emergency */}
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.85rem', color: 'white', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              🆘 {t('Emergency', 'आपातकाल')}
            </p>
            {[
              { num: '100', label: t('Police', 'पुलिस') },
              { num: '181', label: t('Women Helpline', 'महिला हेल्पलाइन') },
              { num: '15100', label: 'NALSA Legal Aid' },
              { num: '1930', label: t('Cyber Crime', 'साइबर अपराध') },
              { num: '1098', label: t('Child Helpline', 'बाल हेल्पलाइन') },
            ].map(h => (
              <a key={h.num} href={`tel:${h.num}`} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                textDecoration: 'none', padding: '5px 0',
              }}>
                <span style={{ fontSize: '0.83rem', color: 'var(--color-text-muted)' }}>{h.label}</span>
                <span style={{ fontSize: '0.83rem', fontWeight: 700, color: 'var(--color-accent)' }}>{h.num}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          paddingTop: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <p style={{ fontSize: '0.78rem', color: 'var(--color-text-subtle)', margin: 0 }}>
            © 2024 VoiceLegal.
            {' '}{t(
              'For awareness only — not a substitute for legal advice. Consult a qualified lawyer.',
              'केवल जागरूकता हेतु — कानूनी सलाह का विकल्प नहीं। योग्य वकील से परामर्श करें।'
            )}
          </p>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-text-subtle)' }}>
              Built with React · GPT-4o · Web Speech API
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-text-subtle)' }}>•</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>
              {t('Made with ❤️ by Tushar Bhatt', 'Tushar Bhatt द्वारा ❤️ से निर्मित')}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
