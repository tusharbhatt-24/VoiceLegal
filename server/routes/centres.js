const express = require('express');
const router = express.Router();
const https = require('https');

// ─── Mock Legal Aid Centres for India (fallback when no Google Maps key) ──────
const MOCK_CENTRES = [
  {
    id: 'nalsa-delhi',
    name: 'NALSA — National Legal Services Authority',
    type: 'NALSA',
    address: 'Jaisingh Road, New Delhi, 110001',
    phone: '15100',
    lat: 28.6273,
    lng: 77.2176,
    free: true,
    hours: 'Mon–Sat 10am–5pm',
    website: 'https://nalsa.gov.in',
  },
  {
    id: 'dlsa-delhi',
    name: 'Delhi State Legal Services Authority',
    type: 'SLSA',
    address: 'Patiala House Courts, New Delhi',
    phone: '011-23386175',
    lat: 28.6200,
    lng: 77.2320,
    free: true,
    hours: 'Mon–Sat 10am–5pm',
    website: 'https://dslsa.org',
  },
  {
    id: 'hc-bombay',
    name: 'High Court Legal Services Committee, Mumbai',
    type: 'High Court',
    address: 'High Court Building, Fort, Mumbai, 400032',
    phone: '022-22630545',
    lat: 18.9342,
    lng: 72.8364,
    free: true,
    hours: 'Mon–Fri 10:30am–5pm',
    website: 'https://bombayhighcourt.nic.in',
  },
  {
    id: 'tlsa-chennai',
    name: 'Tamil Nadu State Legal Services Authority',
    type: 'SLSA',
    address: 'High Court Annexe, Chennai, 600104',
    phone: '044-25336460',
    lat: 13.0524,
    lng: 80.2741,
    free: true,
    hours: 'Mon–Sat 10am–5pm',
    website: 'http://tnslsa.gov.in',
  },
  {
    id: 'kslsa-bangalore',
    name: 'Karnataka State Legal Services Authority',
    type: 'SLSA',
    address: 'High Court of Karnataka, Bengaluru, 560001',
    phone: '080-22868800',
    lat: 12.9771,
    lng: 77.5947,
    free: true,
    hours: 'Mon–Sat 10am–5pm',
    website: 'http://kslsa.kar.nic.in',
  },
  {
    id: 'hrlngo-delhi',
    name: 'Human Rights Law Network',
    type: 'NGO',
    address: 'Bhagwan Das Road, New Delhi, 110001',
    phone: '011-23355922',
    lat: 28.6307,
    lng: 77.2418,
    free: true,
    hours: 'Mon–Fri 10am–6pm',
    website: 'https://hrln.org',
  },
  {
    id: 'agami-mumbai',
    name: 'iCall (TISS) — Free Legal Helpline',
    type: 'NGO',
    address: 'Tata Institute of Social Sciences, Mumbai',
    phone: '9152987821',
    lat: 19.0435,
    lng: 72.8776,
    free: true,
    hours: 'Mon–Sat 8am–10pm',
    website: 'https://icallhelpline.org',
  },
  {
    id: 'slsa-kolkata',
    name: 'West Bengal State Legal Services Authority',
    type: 'SLSA',
    address: 'High Court, Kolkata, 700001',
    phone: '033-22135445',
    lat: 22.5726,
    lng: 88.3617,
    free: true,
    hours: 'Mon–Sat 10am–5pm',
    website: null,
  },
];

// ─── GET /api/centres?lat=&lng=&type= ─────────────────────────────────────────
router.get('/', async (req, res) => {
  const { lat, lng, type } = req.query;
  const GOOGLE_KEY = process.env.GOOGLE_MAPS_API_KEY;

  // If no Google key or no coordinates, return mock data
  if (!GOOGLE_KEY || GOOGLE_KEY === 'your_google_maps_api_key_here' || !lat || !lng) {
    let centres = [...MOCK_CENTRES];
    if (type && type !== 'all') {
      centres = centres.filter(c => c.type.toLowerCase() === type.toLowerCase());
    }

    // Sort by approximate distance if coordinates provided
    if (lat && lng) {
      const userLat = parseFloat(lat);
      const userLng = parseFloat(lng);
      centres.sort((a, b) => {
        const distA = Math.hypot(a.lat - userLat, a.lng - userLng);
        const distB = Math.hypot(b.lat - userLat, b.lng - userLng);
        return distA - distB;
      });
    }

    return res.json({ source: 'mock', centres });
  }

  // ─── Google Places Nearby Search ──────────────────────────────────────────
  try {
    const radius = 20000; // 20km
    const keyword = encodeURIComponent('legal aid lawyer court');
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&keyword=${keyword}&key=${GOOGLE_KEY}`;

    https.get(url, (apiRes) => {
      let data = '';
      apiRes.on('data', chunk => (data += chunk));
      apiRes.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          const centres = parsed.results.map(p => ({
            id: p.place_id,
            name: p.name,
            type: 'Legal Centre',
            address: p.vicinity,
            lat: p.geometry.location.lat,
            lng: p.geometry.location.lng,
            free: false,
            rating: p.rating,
            open: p.opening_hours?.open_now,
          }));
          res.json({ source: 'google', centres });
        } catch (e) {
          res.json({ source: 'mock', centres: MOCK_CENTRES });
        }
      });
    });
  } catch (err) {
    res.json({ source: 'mock', centres: MOCK_CENTRES });
  }
});

module.exports = router;
