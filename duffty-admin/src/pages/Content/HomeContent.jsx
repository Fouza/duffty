import { useState } from 'react';
import useSettings from '@helpers/useSettings.js';
import { emptyL, L } from '@helpers/format.js';
import { SHOP_URL } from '@api/client.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import LocalizedField from '@components/LocalizedField/LocalizedField.jsx';
import ImagePicker from '@components/ImagePicker/ImagePicker.jsx';
import ListEditor from '@components/ListEditor/ListEditor.jsx';
import Toggle from '@components/Toggle/Toggle.jsx';

const ICONS = ['bottle', 'leaf', 'truck', 'shield', 'diamond', 'recycle', 'sparkle', 'box', 'heart', 'lock', 'clock', 'globe'];
const SECTIONS = ['announcements', 'hero', 'benefits', 'universe', 'values', 'newsletter', 'faq'];

function Features({ items, onChange }) {
  return <ListEditor items={items} onChange={onChange} addLabel="Add item" newItem={() => ({ icon: 'sparkle', title: emptyL(), text: emptyL() })} itemTitle={(b) => L(b.title) || 'New item'}
    renderItem={(b, set) => (<>
      <label className="form-label">Icon</label>
      <select className="form-select form-select-sm mb-2" style={{ maxWidth: 200 }} value={b.icon} onChange={(e) => set({ ...b, icon: e.target.value })}>{ICONS.map((i) => <option key={i}>{i}</option>)}</select>
      <LocalizedField label="Title" value={b.title} onChange={(v) => set({ ...b, title: v })} />
      <LocalizedField label="Text" value={b.text} onChange={(v) => set({ ...b, text: v })} />
    </>)} />;
}

export default function HomeContent() {
  const { s, set, setIn, save, saving } = useSettings();
  const [tab, setTab] = useState('hero');
  if (!s) return <div className="spinner-border spinner-border-sm" />;
  const TABS = [['announcements', 'Top bar'], ['hero', 'Hero slider'], ['benefits', 'Benefits strip'], ['universe', '“Our universe”'], ['values', 'Values strip'], ['newsletter', 'Newsletter & popup'], ['faq', 'FAQ']];
  return (
    <>
      <PageHeader title="Homepage" subtitle="Everything visible on the homepage, in German, English and French." actions={<><a className="btn btn-sm btn-outline-dark" href={`${SHOP_URL}/de`} target="_blank" rel="noreferrer">Preview ↗</a><button type="button" className="btn btn-sm btn-dark" disabled={saving} onClick={() => save(SECTIONS)}>{saving ? 'Saving…' : 'Save all'}</button></>} />
      <ul className="nav nav-tabs mb-3 flex-nowrap overflow-auto">{TABS.map(([k, l]) => <li key={k} className="nav-item"><button type="button" className={`nav-link text-nowrap ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button></li>)}</ul>
      <div style={{ maxWidth: 900 }}>
        {tab === 'announcements' && <><p className="fs-7 text-muted-2">Short messages in the black bar at the very top (desktop shows all, mobile rotates).</p>
          <ListEditor items={s.announcements || []} onChange={(v) => set('announcements', v)} addLabel="Add message" newItem={emptyL} itemTitle={(a) => L(a) || 'New message'} renderItem={(a, setA) => <LocalizedField label="Message" value={a} onChange={setA} />} /></>}
        {tab === 'hero' && <><p className="fs-7 text-muted-2">Big slides at the top. Use <code>&lt;br&gt;</code> in the title for a line break. Links: <code>/shop</code>, <code>/p/intense</code>, <code>/collections/homme</code>.</p>
          <ListEditor items={s.hero || []} onChange={(v) => set('hero', v)} addLabel="Add slide" newItem={() => ({ image: '', eyebrow: emptyL(), title: emptyL(), subtitle: emptyL(), ctaLabel: emptyL(), ctaLink: '/shop' })} itemTitle={(h, i) => `Slide ${i + 1}: ${L(h.title).replace(/<br>/g, ' ')}`}
            renderItem={(h, setH) => (<div className="row g-3">
              <div className="col-md-4"><ImagePicker label="Image (landscape, 1600 px+)" value={h.image} onChange={(v) => setH({ ...h, image: v })} /></div>
              <div className="col-md-8">
                <LocalizedField label="Small text above the title" value={h.eyebrow} onChange={(v) => setH({ ...h, eyebrow: v })} />
                <LocalizedField label="Title" value={h.title} onChange={(v) => setH({ ...h, title: v })} />
                <LocalizedField label="Subtitle" value={h.subtitle} onChange={(v) => setH({ ...h, subtitle: v })} />
                <div className="row g-2"><div className="col-md-7"><LocalizedField label="Button text" value={h.ctaLabel} onChange={(v) => setH({ ...h, ctaLabel: v })} /></div><div className="col-md-5"><label className="form-label">Button link</label><input className="form-control" value={h.ctaLink || ''} onChange={(e) => setH({ ...h, ctaLink: e.target.value })} /></div></div>
              </div>
            </div>)} /></>}
        {tab === 'benefits' && <Features items={s.benefits || []} onChange={(v) => set('benefits', v)} />}
        {tab === 'values' && <Features items={s.values || []} onChange={(v) => set('values', v)} />}
        {tab === 'universe' && <div className="card"><div className="card-body row g-3">
          <div className="col-md-4"><ImagePicker label="Image" value={s.universe?.image} onChange={(v) => setIn('universe', 'image', v)} /></div>
          <div className="col-md-8">
            <LocalizedField label="Small text" value={s.universe?.eyebrow} onChange={(v) => setIn('universe', 'eyebrow', v)} />
            <LocalizedField label="Title" value={s.universe?.title} onChange={(v) => setIn('universe', 'title', v)} />
            <LocalizedField label="Text" type="textarea" rows={4} value={s.universe?.text} onChange={(v) => setIn('universe', 'text', v)} />
            <div className="row g-2"><div className="col-md-7"><LocalizedField label="Button text" value={s.universe?.ctaLabel} onChange={(v) => setIn('universe', 'ctaLabel', v)} /></div><div className="col-md-5"><label className="form-label">Button link</label><input className="form-control" value={s.universe?.ctaLink || ''} onChange={(e) => setIn('universe', 'ctaLink', e.target.value)} /></div></div>
          </div>
        </div></div>}
        {tab === 'newsletter' && <div className="card"><div className="card-body">
          <LocalizedField label="Title" value={s.newsletter?.title} onChange={(v) => setIn('newsletter', 'title', v)} />
          <LocalizedField label="Text" type="textarea" value={s.newsletter?.text} onChange={(v) => setIn('newsletter', 'text', v)} />
          <LocalizedField label="Welcome offer (popup title)" value={s.newsletter?.welcomeOffer} onChange={(v) => setIn('newsletter', 'welcomeOffer', v)} />
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label">Welcome discount code</label><input className="form-control text-uppercase" value={s.newsletter?.welcomeCouponCode || ''} onChange={(e) => setIn('newsletter', 'welcomeCouponCode', e.target.value.toUpperCase())} /><div className="form-text">Sent after the subscriber confirms. Create it under Discount codes.</div></div>
            <div className="col-md-6"><label className="form-label">Popup delay (seconds)</label><input type="number" className="form-control" value={s.newsletter?.popupDelaySeconds ?? 12} onChange={(e) => setIn('newsletter', 'popupDelaySeconds', Number(e.target.value))} /></div>
          </div>
          <div className="mt-3"><Toggle label="Show the newsletter popup" checked={s.newsletter?.popupEnabled} onChange={(v) => setIn('newsletter', 'popupEnabled', v)} /></div>
          <ImagePicker label="Image (popup + newsletter section)" value={s.newsletter?.image} onChange={(v) => setIn('newsletter', 'image', v)} />
        </div></div>}
        {tab === 'faq' && <><p className="fs-7 text-muted-2">Shown on every product page and on the FAQ page (also as Google FAQ rich results).</p>
          <ListEditor items={s.faq || []} onChange={(v) => set('faq', v)} addLabel="Add question" newItem={() => ({ question: emptyL(), answer: emptyL() })} itemTitle={(f) => L(f.question) || 'New question'}
            renderItem={(f, setF) => <><LocalizedField label="Question" value={f.question} onChange={(v) => setF({ ...f, question: v })} /><LocalizedField label="Answer" type="textarea" value={f.answer} onChange={(v) => setF({ ...f, answer: v })} /></>} /></>}
      </div>
      <div className="sticky-actions d-flex justify-content-end"><button type="button" className="btn btn-dark" disabled={saving} onClick={() => save(SECTIONS)}>{saving ? 'Saving…' : 'Save homepage'}</button></div>
    </>
  );
}
