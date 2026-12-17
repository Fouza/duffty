import { describe, it, expect } from 'vitest';
import { languageForCountry } from './detectLanguage.js';
import { makeI18n } from './index.jsx';

describe('languageForCountry', () => {
  it('German-speaking countries → de', () => { expect(languageForCountry('DE', ['en-US'])).toBe('de'); expect(languageForCountry('AT')).toBe('de'); });
  it('French-speaking countries → fr', () => { expect(languageForCountry('FR', ['en'])).toBe('fr'); expect(languageForCountry('MA')).toBe('fr'); });
  it('multilingual countries follow the browser', () => { expect(languageForCountry('CH', ['fr-CH'])).toBe('fr'); expect(languageForCountry('BE', ['de'])).toBe('de'); expect(languageForCountry('CH', ['it'])).toBe('de'); });
  it('other countries → English unless the browser is fr/de', () => { expect(languageForCountry('US', ['en-US'])).toBe('en'); expect(languageForCountry('ES', ['fr'])).toBe('fr'); });
  it('no country → browser, then German', () => { expect(languageForCountry('', ['fr-FR'])).toBe('fr'); expect(languageForCountry('', ['es'])).toBe('de'); });
});

describe('i18n', () => {
  it('formats money per locale and falls back to German', () => {
    expect(makeI18n('de').money(79.9)).toMatch(/79,90\s€/);
    expect(makeI18n('en').money(79.9)).toMatch(/€79\.90/);
    expect(makeI18n('fr').tr({ de: 'Hallo', fr: '' })).toBe('Hallo');
    expect(makeI18n('fr').link('/shop')).toBe('/fr/shop');
    expect(makeI18n('en').t('cart.toFree', '10 €')).toContain('10 €');
  });
});
