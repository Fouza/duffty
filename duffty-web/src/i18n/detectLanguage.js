// First visit: saved choice → visitor's country (Vercel geo header via /api/geo) → browser language → German
import { LANGUAGES, DEFAULT_LANGUAGE } from './index.jsx';

export const LANG_KEY = 'duffty_lang';
const GERMAN = ['DE', 'AT', 'CH', 'LI', 'LU'];
const FRENCH = ['FR', 'BE', 'MC', 'DZ', 'MA', 'TN', 'SN', 'CI', 'CM', 'RE', 'GP', 'MQ', 'GF', 'YT', 'NC', 'PF'];

export function languageForCountry(country, browserLangs = []) {
  const c = String(country || '').toUpperCase();
  const browser = browserLangs.map((l) => l.slice(0, 2).toLowerCase());
  // Multilingual countries: let the browser decide between the shop languages
  if (['CH', 'BE', 'LU'].includes(c)) { const b = browser.find((l) => LANGUAGES.includes(l)); if (b) return b; }
  if (GERMAN.includes(c)) return 'de';
  if (FRENCH.includes(c)) return 'fr';
  if (c) return browser.find((l) => LANGUAGES.includes(l)) === 'de' ? 'de' : browser.includes('fr') ? 'fr' : 'en';
  return browser.find((l) => LANGUAGES.includes(l)) || DEFAULT_LANGUAGE;
}

export async function detectLanguage() {
  const saved = localStorage.getItem(LANG_KEY);
  if (LANGUAGES.includes(saved)) return saved;
  let country = '';
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1500);
    const r = await fetch('/api/geo', { signal: ctrl.signal });
    clearTimeout(timer);
    if (r.ok && r.headers.get('content-type')?.includes('json')) country = (await r.json()).country || '';
  } catch { /* dev or blocked: fall back to the browser */ }
  return languageForCountry(country, navigator.languages || [navigator.language || '']);
}
