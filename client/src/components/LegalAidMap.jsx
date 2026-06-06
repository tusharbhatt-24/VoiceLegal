import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Globe, Navigation, Filter, Loader } from 'lucide-react';
import { getLegalCentres } from '../services/api';
import { useLang } from '../context/LangContext';

const TYPE_COLORS = {
  NALSA: '#7c3aed',
  SLSA: '#3b82f6',
  'High Court': '#f59e0b',
  NGO: '#10b981',
  default: '#64748b',
};

const TYPE_FILTERS = [
  { value: 'all', en: 'All', hi: 'सभी' },
  { value: 'NALSA', en: 'NALSA', hi: 'NALSA' },
  { value: 'SLSA', en: 'State Legal Aid', hi: 'राज्य विधिक सहायता' },
  { value: 'NGO', en: 'NGOs', hi: 'NGO' },
  { value: 'High Court', en: 'High Courts', hi: 'उच्च न्यायालय' },
];

const CentreCard = ({ centre, lang }) => {
  const color = TYPE_COLORS[centre.type] || TYPE_COLORS.default;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      whileHover={{ y: -3 }}
      className="glass"
      style={{ padding: '20px', cursor: 'default', position: 'relative', overflow: 'hidden' }}
    >
      {/* Color accent bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        height: '3px',
        background: `linear-gradient(90deg, ${color}, transparent)`,
      }} />

      {/* Type badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <span style={{
          padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700,
          background: `${color}20`, border: `1px solid ${color}40`, color,
        }}>
          {centre.type}
        </span>
        {centre.free && (
          <span style={{
            padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700,
            background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)',
            color: '#10b981',
          }}>
            ✓ Free
          </span>
        )}
      </div>

      <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: 'white', marginBottom: '8px', lineHeight: 1.4 }}>
        {centre.name}
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
          <MapPin size={13} style={{ color: 'var(--color-text-subtle)', flexShrink: 0, marginTop: '3px' }} />
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.5 }}>{centre.address}</p>
        </div>
        {centre.hours && (
          <p style={{ fontSize: '0.78rem', color: 'var(--color-text-subtle)', margin: 0, paddingLeft: '19px' }}>
            🕐 {centre.hours}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginTop: '14px', flexWrap: 'wrap' }}>
        {centre.phone && (
          <a
            href={`tel:${centre.phone}`}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              padding: '6px 12px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px', fontSize: '0.78rem',
              color: 'var(--color-text-muted)', textDecoration: 'none',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = 'white'; e.currentTarget.style.borderColor = color; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-muted)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
          >
            <Phone size={12} /> {centre.phone}
          </a>
        )}
        <a
          href={`https://maps.google.com/?q=${centre.lat},${centre.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            padding: '6px 12px',
            background: `${color}15`,
            border: `1px solid ${color}30`,
            borderRadius: '8px', fontSize: '0.78rem',
            color, textDecoration: 'none',
            transition: 'all 0.2s',
          }}
        >
          <Navigation size={12} /> Directions
        </a>
        {centre.website && (
          <a
            href={centre.website}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              padding: '6px 12px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '8px', fontSize: '0.78rem',
              color: 'var(--color-text-subtle)', textDecoration: 'none',
            }}
          >
            <Globe size={12} /> Website
          </a>
        )}
      </div>
    </motion.div>
  );
};

export default function LegalAidMap() {
  const { lang, t } = useLang();
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);

  const fetchCentres = (lat, lng) => {
    setLoading(true);
    getLegalCentres({ lat, lng, type: filter === 'all' ? undefined : filter })
      .then(data => setCentres(data.centres || []))
      .catch(() => setCentres([]))
      .finally(() => setLoading(false));
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(t('Geolocation not supported', 'जियोलोकेशन समर्थित नहीं'));
      fetchCentres(null, null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        fetchCentres(latitude, longitude);
      },
      () => {
        setLocationError(t('Location access denied — showing all centres', 'स्थान अस्वीकृत — सभी केंद्र दिखा रहे हैं'));
        fetchCentres(null, null);
      }
    );
  };

  useEffect(() => {
    fetchCentres(null, null);
  }, [filter]);

  const displayed = centres.filter(c => filter === 'all' || c.type === filter);

  return (
    <section id="centres" style={{ paddingTop: '80px', paddingBottom: '80px' }}>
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
            background: 'rgba(16,185,129,0.1)',
            border: '1px solid rgba(16,185,129,0.25)',
            borderRadius: '999px', fontSize: '0.8rem',
            fontWeight: 600, color: '#10b981', marginBottom: '16px',
          }}>
            <MapPin size={14} />
            {t('Free Legal Aid Across India', 'पूरे भारत में निःशुल्क विधिक सहायता')}
          </span>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 800, color: 'white', letterSpacing: '-1px', marginBottom: '12px' }}>
            {t('Find Legal Aid Centres', 'विधिक सहायता केन्द्र खोजें')}
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', maxWidth: '520px', margin: '0 auto 24px' }}>
            {t(
              'Free government legal aid centres, NGOs, and courts across India. Call NALSA at 15100 for immediate help.',
              'पूरे भारत में सरकारी विधिक सहायता केन्द्र, NGO और अदालतें। तत्काल सहायता के लिए NALSA को 15100 पर कॉल करें।'
            )}
          </p>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleGetLocation}
            className="btn-primary"
            style={{ margin: '0 auto' }}
          >
            <Navigation size={16} />
            {t('Find Centres Near Me', 'मेरे पास केंद्र खोजें')}
          </motion.button>

          {locationError && (
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-subtle)', marginTop: '8px' }}>
              ℹ️ {locationError}
            </p>
          )}
        </motion.div>

        {/* Filter bar */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px', justifyContent: 'center' }}>
          {TYPE_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              style={{
                padding: '7px 16px',
                borderRadius: '999px', fontSize: '0.82rem', fontWeight: 600,
                cursor: 'pointer', transition: 'all 0.2s',
                background: filter === f.value ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                border: `1px solid ${filter === f.value ? 'var(--color-primary)' : 'rgba(255,255,255,0.08)'}`,
                color: filter === f.value ? 'white' : 'var(--color-text-muted)',
              }}
            >
              {lang === 'hi' ? f.hi : f.en}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px', gap: '12px', color: 'var(--color-text-muted)', alignItems: 'center' }}>
            <Loader size={20} style={{ animation: 'spin 1s linear infinite' }} />
            {t('Loading centres...', 'केंद्र लोड हो रहे हैं...')}
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '16px',
          }}>
            {(displayed.length ? displayed : centres).map(centre => (
              <CentreCard key={centre.id} centre={centre} lang={lang} />
            ))}
          </div>
        )}

        {/* NALSA CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            marginTop: '40px',
            padding: '28px 32px',
            background: 'linear-gradient(135deg, rgba(109,40,217,0.15), rgba(245,158,11,0.08))',
            border: '1px solid rgba(109,40,217,0.25)',
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h3 style={{ fontWeight: 800, fontSize: '1.2rem', color: 'white', marginBottom: '6px' }}>
              {t('Not sure where to start?', 'कहाँ से शुरू करें?')}
            </h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: 0 }}>
              {t(
                'NALSA provides free legal aid to eligible citizens. Call 15100 — available in all states.',
                'NALSA पात्र नागरिकों को निःशुल्क विधिक सहायता प्रदान करता है। 15100 पर कॉल करें।'
              )}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <a href="tel:15100" className="btn-accent">
              📞 15100 (NALSA)
            </a>
            <a href="https://nalsa.gov.in" target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <Globe size={16} /> nalsa.gov.in
            </a>
          </div>
        </motion.div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </section>
  );
}
