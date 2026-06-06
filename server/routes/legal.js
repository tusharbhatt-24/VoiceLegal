const express = require('express');
const router = express.Router();

const LEGAL_CATEGORIES = [
  {
    id: 'fundamental-rights',
    title: 'Fundamental Rights',
    titleHi: 'मौलिक अधिकार',
    icon: '⚖️',
    color: '#7C3AED',
    description: 'Rights guaranteed by the Indian Constitution (Articles 12–35)',
    descriptionHi: 'भारतीय संविधान द्वारा गारंटीकृत अधिकार (अनुच्छेद 12-35)',
    topics: [
      { en: 'Right to Equality (Art. 14-18)', hi: 'समानता का अधिकार (अनुच्छेद 14-18)' },
      { en: 'Right to Freedom (Art. 19-22)', hi: 'स्वतंत्रता का अधिकार (अनुच्छेद 19-22)' },
      { en: 'Right against Exploitation (Art. 23-24)', hi: 'शोषण के विरुद्ध अधिकार (अनुच्छेद 23-24)' },
      { en: 'Right to Constitutional Remedies (Art. 32)', hi: 'संवैधानिक उपचारों का अधिकार (अनुच्छेद 32)' },
    ],
    helpline: null,
  },
  {
    id: 'rti',
    title: 'Right to Information',
    titleHi: 'सूचना का अधिकार (RTI)',
    icon: '📋',
    color: '#F59E0B',
    description: 'File RTI applications to access government information',
    descriptionHi: 'सरकारी जानकारी प्राप्त करने के लिए RTI आवेदन दाखिल करें',
    topics: [
      { en: 'How to file an RTI', hi: 'RTI कैसे दाखिल करें' },
      { en: 'Appeal process (First & Second Appeal)', hi: 'अपील प्रक्रिया (प्रथम एवं द्वितीय अपील)' },
      { en: 'Central vs State PIO', hi: 'केंद्रीय बनाम राज्य PIO' },
      { en: 'Online RTI Portal — rtionline.gov.in', hi: 'ऑनलाइन RTI पोर्टल' },
    ],
    helpline: null,
  },
  {
    id: 'domestic-violence',
    title: 'Domestic Violence',
    titleHi: 'घरेलू हिंसा',
    icon: '🛡️',
    color: '#EF4444',
    description: 'Protection under the Domestic Violence Act, 2005',
    descriptionHi: 'घरेलू हिंसा अधिनियम, 2005 के तहत सुरक्षा',
    topics: [
      { en: 'Filing a DV complaint', hi: 'DV शिकायत दर्ज करना' },
      { en: 'Protection, Residence & Monetary Orders', hi: 'संरक्षण, निवास एवं आर्थिक आदेश' },
      { en: 'Role of Protection Officer', hi: 'संरक्षण अधिकारी की भूमिका' },
      { en: 'One Stop Centres (Sakhi)', hi: 'वन स्टॉप सेंटर (सखी)' },
    ],
    helpline: '181 (Women Helpline)',
  },
  {
    id: 'labour',
    title: 'Labour Rights',
    titleHi: 'श्रम अधिकार',
    icon: '👷',
    color: '#10B981',
    description: 'Minimum wages, PF, ESI, and workplace rights',
    descriptionHi: 'न्यूनतम वेतन, PF, ESI और कार्यस्थल अधिकार',
    topics: [
      { en: 'Minimum Wages Act', hi: 'न्यूनतम वेतन अधिनियम' },
      { en: 'EPF & ESI entitlements', hi: 'EPF और ESI अधिकार' },
      { en: 'MGNREGA — 100 days work guarantee', hi: 'मनरेगा — 100 दिन काम की गारंटी' },
      { en: 'POSH Act — Workplace harassment', hi: 'POSH अधिनियम — कार्यस्थल उत्पीड़न' },
    ],
    helpline: '14447 (Labour)',
  },
  {
    id: 'consumer',
    title: 'Consumer Rights',
    titleHi: 'उपभोक्ता अधिकार',
    icon: '🛒',
    color: '#3B82F6',
    description: 'Consumer Protection Act, 2019 — file complaints & get compensation',
    descriptionHi: 'उपभोक्ता संरक्षण अधिनियम, 2019 — शिकायत दर्ज करें',
    topics: [
      { en: 'Filing in Consumer Forum', hi: 'उपभोक्ता फोरम में शिकायत' },
      { en: 'E-commerce complaints — consumerhelpline.gov.in', hi: 'ई-कॉमर्स शिकायत' },
      { en: 'Defective goods & deficient services', hi: 'दोषपूर्ण सामान और सेवाएं' },
      { en: 'National Consumer Disputes Redressal Commission', hi: 'राष्ट्रीय उपभोक्ता आयोग' },
    ],
    helpline: '1800-11-4000',
  },
  {
    id: 'property',
    title: 'Property & Land',
    titleHi: 'संपत्ति और भूमि',
    icon: '🏠',
    color: '#F97316',
    description: 'Tenant rights, land acquisition, property disputes',
    descriptionHi: 'किरायेदार अधिकार, भूमि अधिग्रहण, संपत्ति विवाद',
    topics: [
      { en: 'Tenant vs Landlord rights', hi: 'किरायेदार और मकान मालिक के अधिकार' },
      { en: 'RERA — Real Estate Regulation', hi: 'RERA — रियल एस्टेट विनियमन' },
      { en: 'Land Acquisition Act, 2013', hi: 'भूमि अधिग्रहण अधिनियम, 2013' },
      { en: 'Revenue court process', hi: 'राजस्व न्यायालय प्रक्रिया' },
    ],
    helpline: null,
  },
];

// GET /api/legal/categories
router.get('/categories', (req, res) => {
  res.json(LEGAL_CATEGORIES);
});

// GET /api/legal/helplines
router.get('/helplines', (req, res) => {
  res.json([
    { name: 'Police', nameHi: 'पुलिस', number: '100', icon: '🚔' },
    { name: 'Women Helpline', nameHi: 'महिला हेल्पलाइन', number: '181', icon: '👩' },
    { name: 'Child Helpline', nameHi: 'बाल हेल्पलाइन', number: '1098', icon: '🧒' },
    { name: 'NALSA Legal Aid', nameHi: 'NALSA विधिक सहायता', number: '15100', icon: '⚖️' },
    { name: 'Consumer Helpline', nameHi: 'उपभोक्ता हेल्पलाइन', number: '1915', icon: '🛒' },
    { name: 'Senior Citizens', nameHi: 'वरिष्ठ नागरिक', number: '14567', icon: '👴' },
    { name: 'Ambulance / Medical', nameHi: 'एम्बुलेंस', number: '108', icon: '🚑' },
    { name: 'Cyber Crime', nameHi: 'साइबर अपराध', number: '1930', icon: '💻' },
  ]);
});

module.exports = router;
