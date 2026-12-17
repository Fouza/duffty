// Tiny i18n: t('product.addToCart'), tr(product.description), money(79.9), link('/shop')
import { createContext, useContext, useMemo, Fragment } from 'react';
import de from './de.js';
import en from './en.js';
import fr from './fr.js';

export const LANGUAGES = ['de', 'en', 'fr'];
export const DEFAULT_LANGUAGE = 'de';
export const LANGUAGE_NAMES = { de: 'Deutsch', en: 'English', fr: 'Français' };
const DICTS = { de, en, fr };
const LOCALES = { de: 'de-DE', en: 'en-IE', fr: 'fr-FR' };

const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

export function makeI18n(lang) {
  const dict = DICTS[lang] || de;
  const locale = LOCALES[lang] || 'de-DE';
  const currency = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' });
  return {
    lang, locale,
    t: (key, ...args) => { const v = get(dict, key) ?? get(de, key) ?? key; return typeof v === 'function' ? v(...args) : v; },
    // localized field { de, en, fr } from the API, with fallback
    tr: (field) => (field == null ? '' : typeof field === 'string' ? field : field[lang] || field.de || field.en || field.fr || ''),
    money: (n) => currency.format(Number(n) || 0),
    date: (d, opts = { day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat(locale, opts).format(new Date(d)),
    link: (path = '') => `/${lang}${path.startsWith('/') || !path ? path : `/${path}`}`,
  };
}

const I18nContext = createContext(makeI18n(DEFAULT_LANGUAGE));
export function I18nProvider({ lang, children }) {
  const value = useMemo(() => makeI18n(lang), [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
export const useI18n = () => useContext(I18nContext);

// Replaces {name} placeholders with React nodes: interpolate('I accept the {agb}', { agb: <Link/> })
export function interpolate(str, nodes) {
  return String(str).split(/(\{\w+\})/).map((part, i) => {
    const m = part.match(/^\{(\w+)\}$/);
    return <Fragment key={i}>{m ? nodes[m[1]] : part}</Fragment>;
  });
}
