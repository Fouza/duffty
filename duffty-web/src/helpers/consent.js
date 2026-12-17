// Cookie consent stored in the browser: { necessary: true, statistics, marketing, date }
const KEY = 'duffty_consent_v1';
const listeners = new Set();

export const getConsent = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
export function setConsent(c) {
  const value = { necessary: true, statistics: !!c.statistics, marketing: !!c.marketing, date: new Date().toISOString() };
  localStorage.setItem(KEY, JSON.stringify(value));
  listeners.forEach((fn) => fn(value));
  return value;
}
export const onConsentChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
