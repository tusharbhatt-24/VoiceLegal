/** True when an env value looks like a real secret (not a template placeholder). */
const isConfiguredKey = (value) => {
  if (!value || typeof value !== 'string') return false;
  const v = value.trim();
  if (v.length < 8) return false;
  if (/<[^>]+>/.test(v)) return false;
  if (/your_|placeholder|example|xxxxx|goes-here|paste_|sk-your|ghp_your/i.test(v)) return false;
  return true;
};

module.exports = { isConfiguredKey };
