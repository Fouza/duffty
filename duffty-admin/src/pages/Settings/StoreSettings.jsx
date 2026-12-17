import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import useSettings from '@helpers/useSettings.js';
import { sendTestEmail } from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';
import { emptyL } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import ListEditor from '@components/ListEditor/ListEditor.jsx';
import LocalizedField from '@components/LocalizedField/LocalizedField.jsx';
import ImagePicker from '@components/ImagePicker/ImagePicker.jsx';
import Toggle from '@components/Toggle/Toggle.jsx';

const Field = ({ label, value, onChange, help, type = 'text', col = 6, placeholder }) => (
  <div className={`col-md-${col}`}><label className="form-label">{label}</label><input type={type} className="form-control" value={value ?? ''} onChange={(e) => onChange(type === 'number' ? Number(e.target.value) : e.target.value)} placeholder={placeholder} />{help && <div className="form-text">{help}</div>}</div>
);
const Status = ({ ok, label }) => <div className="fs-7 mb-1">{ok ? '🟢' : '🔴'} {label}</div>;

export default function StoreSettings() {
  const dispatch = useDispatch();
  const user = useSelector((st) => st.auth.user);
  const { s, setIn, save, saving } = useSettings();
  const [tab, setTab] = useState('store');
  const [testTo, setTestTo] = useState(user.email);
  if (!s) return <div className="spinner-border spinner-border-sm" />;
  const st = s.store || {};
  const b = s.payments?.bankDetails || {};
  const sections = { store: ['store'], shipping: ['shipping', 'tax'], payments: ['payments'], seo: ['seo', 'social', 'trustpilotUrl'], emails: [] };
  const TABS = [['store', 'Company & contact'], ['shipping', 'Shipping & VAT'], ['payments', 'Payments'], ['seo', 'SEO & social'], ['emails', 'Emails & system']];
  return (
    <>
      <PageHeader title="Store settings" actions={sections[tab].length > 0 && <button type="button" className="btn btn-sm btn-dark" disabled={saving} onClick={() => save(sections[tab])}>{saving ? 'Saving…' : 'Save'}</button>} />
      <ul className="nav nav-tabs mb-3 flex-nowrap overflow-auto">{TABS.map(([k, l]) => <li key={k} className="nav-item"><button type="button" className={`nav-link text-nowrap ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button></li>)}</ul>
      <div style={{ maxWidth: 960 }}>
        {tab === 'store' && <div className="card"><div className="card-body"><div className="row g-3">
          <p className="fs-7 text-muted-2 m-0">Used in the footer, emails, invoices and the Impressum.</p>
          <Field label="Shop name" value={st.name} onChange={(v) => setIn('store', 'name', v)} />
          <Field label="Public support email" value={st.email} onChange={(v) => setIn('store', 'email', v)} type="email" />
          <Field label="Phone" value={st.phone} onChange={(v) => setIn('store', 'phone', v)} />
          <Field label="WhatsApp number" value={st.whatsapp} onChange={(v) => setIn('store', 'whatsapp', v)} help="International format, e.g. +49 151 2345678. Shows a WhatsApp button in the shop." />
          <Field label="Email for new-order notifications" value={st.orderNotificationEmail} onChange={(v) => setIn('store', 'orderNotificationEmail', v)} col={12} help="Empty = support email" />
          <hr className="my-1" />
          <Field label="Company name (legal)" value={st.companyName} onChange={(v) => setIn('store', 'companyName', v)} placeholder="Duffty Parfums GmbH" />
          <Field label="Managing director" value={st.managingDirector} onChange={(v) => setIn('store', 'managingDirector', v)} />
          <Field label="Street & number" value={st.street} onChange={(v) => setIn('store', 'street', v)} col={6} />
          <Field label="ZIP" value={st.zip} onChange={(v) => setIn('store', 'zip', v)} col={2} />
          <Field label="City" value={st.city} onChange={(v) => setIn('store', 'city', v)} col={4} />
          <Field label="Register court" value={st.registerCourt} onChange={(v) => setIn('store', 'registerCourt', v)} col={4} placeholder="Amtsgericht München" />
          <Field label="Register number" value={st.registerNumber} onChange={(v) => setIn('store', 'registerNumber', v)} col={4} placeholder="HRB 123456" />
          <Field label="VAT ID (USt-IdNr.)" value={st.vatId} onChange={(v) => setIn('store', 'vatId', v)} col={4} placeholder="DE123456789" />
        </div></div></div>}
        {tab === 'shipping' && <>
          <div className="card mb-3"><div className="card-body row g-3">
            <Field label="Free shipping from (€)" type="number" value={s.shipping?.freeShippingThreshold} onChange={(v) => setIn('shipping', 'freeShippingThreshold', v)} help="Default for every zone. 0 = never free." />
            <Field label="VAT rate (%)" type="number" value={s.tax?.rate} onChange={(v) => setIn('tax', 'rate', v)} help="Prices you enter already include VAT (19 % in Germany)." />
          </div></div>
          <h6 className="fw-bold">Shipping zones</h6><p className="fs-7 text-muted-2">Customers can only order to countries listed here. Use 2-letter country codes (DE, AT, FR…).</p>
          <ListEditor items={s.shipping?.zones || []} onChange={(v) => setIn('shipping', 'zones', v)} addLabel="Add zone" newItem={() => ({ name: 'New zone', countries: [], price: 9.9, deliveryDays: '3-6' })} itemTitle={(z) => `${z.name} – ${z.countries?.length || 0} countries`}
            renderItem={(z, setZ) => (<div className="row g-2">
              <Field label="Name (shown at checkout)" value={z.name} onChange={(v) => setZ({ ...z, name: v })} col={4} />
              <Field label="Price €" type="number" value={z.price} onChange={(v) => setZ({ ...z, price: v })} col={2} />
              <Field label="Delivery days" value={z.deliveryDays} onChange={(v) => setZ({ ...z, deliveryDays: v })} col={2} />
              <Field label="Free from € (optional)" type="number" value={z.freeAbove ?? ''} onChange={(v) => setZ({ ...z, freeAbove: v || undefined })} col={4} />
              <div className="col-12"><label className="form-label">Countries</label><input className="form-control" value={(z.countries || []).join(', ')} onChange={(e) => setZ({ ...z, countries: e.target.value.toUpperCase().split(/[\s,;]+/).filter(Boolean) })} /></div>
            </div>)} />
        </>}
        {tab === 'payments' && <div className="card"><div className="card-body">
          <Status ok={s.system?.stripeConfigured} label={s.system?.stripeConfigured ? 'Stripe connected' : 'Stripe not connected (STRIPE_SECRET_KEY missing on the server)'} />
          <Status ok={s.system?.stripeWebhookConfigured} label={s.system?.stripeWebhookConfigured ? 'Stripe webhook configured' : 'Stripe webhook secret missing'} />
          <p className="fs-7 text-muted-2 mt-2">Turn on PayPal, Klarna, Apple Pay, Google Pay and SEPA in your Stripe dashboard → Settings → Payment methods. They then appear automatically.</p>
          <Toggle label="Online payment (Stripe)" checked={s.payments?.stripeEnabled} onChange={(v) => setIn('payments', 'stripeEnabled', v)} />
          <Toggle label="Bank transfer (Vorkasse)" checked={s.payments?.bankTransferEnabled} onChange={(v) => setIn('payments', 'bankTransferEnabled', v)} />
          <div className="row g-3 mt-1">
            {[['accountHolder', 'Account holder'], ['iban', 'IBAN'], ['bic', 'BIC'], ['bankName', 'Bank']].map(([k, l]) => <Field key={k} label={l} value={b[k]} onChange={(v) => setIn('payments', 'bankDetails', { ...b, [k]: v })} />)}
          </div>
        </div></div>}
        {tab === 'seo' && <div className="card"><div className="card-body">
          <LocalizedField label="Default Google title" value={s.seo?.defaultTitle || emptyL()} onChange={(v) => setIn('seo', 'defaultTitle', v)} />
          <LocalizedField label="Default Google description" type="textarea" rows={2} value={s.seo?.defaultDescription || emptyL()} onChange={(v) => setIn('seo', 'defaultDescription', v)} />
          <ImagePicker label="Share image (Facebook / WhatsApp previews, 1200×630)" value={s.seo?.ogImage} onChange={(v) => setIn('seo', 'ogImage', v)} />
          <hr /><h6 className="fw-bold">Social profiles (footer icons)</h6>
          <div className="row g-3">{['instagram', 'facebook', 'tiktok', 'youtube', 'pinterest', 'x'].map((k) => <Field key={k} label={k[0].toUpperCase() + k.slice(1)} value={s.social?.[k]} onChange={(v) => setIn('social', k, v)} placeholder="https://" />)}</div>
        </div></div>}
        {tab === 'emails' && <div className="card"><div className="card-body">
          <Status ok={s.system?.mailConfigured} label={s.system?.mailConfigured ? 'Email sending configured (SMTP)' : 'SMTP not configured – emails are not sent'} />
          <div className="d-flex gap-2 mt-3" style={{ maxWidth: 480 }}><input className="form-control" value={testTo} onChange={(e) => setTestTo(e.target.value)} /><button type="button" className="btn btn-outline-dark text-nowrap" onClick={async () => { const r = await sendTestEmail(testTo); dispatch(notify.toast(r.skipped ? { type: 'error', text: 'SMTP not configured' } : r.error ? { type: 'error', text: r.error } : 'Test email sent')); }}>Send test</button></div>
          <hr /><h6 className="fw-bold">Feeds for Google & Meta</h6>
          <p className="fs-7">Product feed (Google Merchant Center, Meta Commerce Manager, TikTok, Pinterest catalogues – add as “scheduled feed”):</p>
          {['de', 'en', 'fr'].map((l) => <div key={l}><code className="fs-8">{s.system?.shopUrl}/feeds/products.xml?lang={l}</code></div>)}
          <p className="fs-7 mt-3">Sitemap (Google Search Console): <code className="fs-8">{s.system?.shopUrl}/sitemap.xml</code></p>
        </div></div>}
      </div>
    </>
  );
}
