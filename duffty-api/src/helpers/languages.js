export const LANGUAGES = ['de', 'en', 'fr'];
export const DEFAULT_LANGUAGE = 'de';
export const pickLang = (lang) => (LANGUAGES.includes(lang) ? lang : DEFAULT_LANGUAGE);
// Read a localized field { de, en, fr } with fallback to German then English
export const tr = (field, lang) => {
  if (!field || typeof field === 'string') return field ?? '';
  return field[lang] || field.de || field.en || field.fr || '';
};
