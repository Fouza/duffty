// React 19 hoists <title>, <meta> and <link> into <head>.
import { useLocation } from 'react-router';
import { useSelector } from 'react-redux';
import { useI18n, LANGUAGES } from '@i18n/index.jsx';

export default function Seo({ title, description, image, type = 'website', noindex = false, jsonLd }) {
  const { lang, tr } = useI18n();
  const { pathname } = useLocation();
  const settings = useSelector((s) => s.settings.data);
  const site = 'DUFFTY Parfums';
  const fullTitle = title ? `${title} | ${site}` : tr(settings?.seo?.defaultTitle) || site;
  const desc = description || tr(settings?.seo?.defaultDescription);
  const img = image || settings?.seo?.ogImage;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const rest = pathname.replace(/^\/(de|en|fr)/, '');
  const verification = settings?.marketing || {};
  return (
    <>
      <title>{fullTitle}</title>
      {desc && <meta name="description" content={desc} />}
      {noindex && <meta name="robots" content="noindex,follow" />}
      <link rel="canonical" href={`${origin}/${lang}${rest}`} />
      {LANGUAGES.map((l) => <link key={l} rel="alternate" hrefLang={l} href={`${origin}/${l}${rest}`} />)}
      <link rel="alternate" hrefLang="x-default" href={`${origin}/de${rest}`} />
      <meta property="og:site_name" content={site} />
      <meta property="og:title" content={fullTitle} />
      {desc && <meta property="og:description" content={desc} />}
      <meta property="og:type" content={type} />
      <meta property="og:locale" content={{ de: 'de_DE', en: 'en_GB', fr: 'fr_FR' }[lang]} />
      {img && <meta property="og:image" content={img} />}
      <meta name="twitter:card" content="summary_large_image" />
      {verification.googleSiteVerification && <meta name="google-site-verification" content={verification.googleSiteVerification} />}
      {verification.facebookDomainVerification && <meta name="facebook-domain-verification" content={verification.facebookDomainVerification} />}
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
    </>
  );
}
