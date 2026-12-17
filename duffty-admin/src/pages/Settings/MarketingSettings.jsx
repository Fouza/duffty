// All tracking IDs in one place. They load in the shop only after the visitor's cookie consent.
import useSettings from '@helpers/useSettings.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';

const GROUPS = [
  { title: 'Meta (Facebook & Instagram)', help: 'Events Manager → Data sources → your Pixel', fields: [
    ['facebookPixelId', 'Pixel ID', '123456789012345'],
    ['metaConversionsApiToken', 'Conversions API access token (secret)', 'EAAG…', 'Sends purchases server-side too (works with ad blockers, better ad results). Events Manager → Settings → Generate access token.', 'password'],
    ['metaTestEventCode', 'Test event code (optional)', 'TEST12345', 'Only while testing in Events Manager → Test events. Empty it afterwards.'],
    ['facebookDomainVerification', 'Domain verification code', 'abc123…', 'Business settings → Brand safety → Domains → Meta tag: paste only the content="…" value.'],
  ] },
  { title: 'Google', help: '', fields: [
    ['ga4MeasurementId', 'Google Analytics 4 – Measurement ID', 'G-XXXXXXXXXX'],
    ['gtmContainerId', 'Google Tag Manager – Container ID (optional)', 'GTM-XXXXXXX', 'Only if you manage tags in GTM. The shop pushes e-commerce events to the dataLayer.'],
    ['googleAdsId', 'Google Ads – Conversion ID', 'AW-123456789'],
    ['googleAdsConversionLabel', 'Google Ads – Purchase conversion label', 'AbCdEfGhIj'],
    ['googleSiteVerification', 'Search Console verification code', 'xyz…', 'Search Console → Add property → HTML tag: paste only the content value.'],
  ] },
  { title: 'TikTok, Pinterest, Snapchat', help: '', fields: [
    ['tiktokPixelId', 'TikTok Pixel ID', 'C1234567890ABCDEF'],
    ['pinterestTagId', 'Pinterest Tag ID', '2612345678901'],
    ['snapPixelId', 'Snap Pixel ID', 'xxxxxxxx-xxxx-…'],
  ] },
  { title: 'Analytics & other', help: '', fields: [
    ['microsoftClarityId', 'Microsoft Clarity project ID (free heatmaps)', 'abcd1234ef'],
    ['customHeadHtml', 'Custom code (advanced)', '<script>…</script>', 'Loaded only after marketing consent.', 'textarea'],
  ] },
];

export default function MarketingSettings() {
  const { s, setIn, save, saving } = useSettings();
  if (!s) return <div className="spinner-border spinner-border-sm" />;
  const m = s.marketing || {};
  const active = ['facebookPixelId', 'ga4MeasurementId', 'gtmContainerId', 'googleAdsId', 'tiktokPixelId', 'pinterestTagId', 'snapPixelId', 'microsoftClarityId'].filter((k) => m[k]);
  return (
    <>
      <PageHeader title="Marketing & tracking" subtitle="Paste your IDs – no code needed. Pixels load only after the visitor accepts cookies (GDPR). Events sent automatically: PageView, ViewContent, AddToCart, InitiateCheckout, Purchase, Search, Lead (newsletter)."
        actions={<button type="button" className="btn btn-sm btn-dark" disabled={saving} onClick={() => save(['marketing'])}>{saving ? 'Saving…' : 'Save'}</button>} />
      <div className="alert alert-light border fs-7">{active.length ? <>Active: <b>{active.length}</b> integration(s).</> : 'No tracking configured yet.'} Test with the free browser extensions “Meta Pixel Helper”, “Tag Assistant” and “TikTok Pixel Helper”.</div>
      <div className="row g-3" style={{ maxWidth: 1100 }}>
        {GROUPS.map((g) => (
          <div key={g.title} className="col-lg-6"><div className="card h-100"><div className="card-header">{g.title}{g.help && <div className="fs-8 text-muted-2 fw-normal">{g.help}</div>}</div><div className="card-body">
            {g.fields.map(([k, label, ph, help, type]) => (
              <div key={k} className="mb-3">
                <label className="form-label">{label} {m[k] && <span className="text-success">●</span>}</label>
                {type === 'textarea'
                  ? <textarea className="form-control font-monospace fs-8" rows={4} value={m[k] || ''} onChange={(e) => setIn('marketing', k, e.target.value)} placeholder={ph} />
                  : <input type={type === 'password' ? 'password' : 'text'} className="form-control font-monospace fs-7" value={m[k] || ''} onChange={(e) => setIn('marketing', k, e.target.value.trim())} placeholder={ph} autoComplete="off" />}
                {help && <div className="form-text">{help}</div>}
              </div>
            ))}
          </div></div></div>
        ))}
      </div>
      <div className="sticky-actions d-flex justify-content-end"><button type="button" className="btn btn-dark" disabled={saving} onClick={() => save(['marketing'])}>Save</button></div>
    </>
  );
}
