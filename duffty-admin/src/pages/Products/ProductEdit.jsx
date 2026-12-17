import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDispatch } from 'react-redux';
import * as adminApi from '@api/admin.js';
import { SHOP_URL } from '@api/client.js';
import { notify } from '@store/notificationsSlice.js';
import { emptyL, money } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import LocalizedField from '@components/LocalizedField/LocalizedField.jsx';
import { GalleryEditor } from '@components/ImagePicker/ImagePicker.jsx';
import Toggle from '@components/Toggle/Toggle.jsx';

const FAMILIES = ['woody', 'floral', 'oriental', 'fresh', 'spicy', 'powdery', 'gourmand', 'aromatic', 'aquatic', 'citrus', 'leather'];
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const BADGES = ['new', 'bestseller', 'limited'];
const PROFILE = [['intensity', 'Intensity', 'soft', 'strong'], ['sillage', 'Sillage', 'close to skin', 'room-filling'], ['longevity', 'Longevity', 'short', 'long'], ['freshWarm', 'Character', 'fresh', 'warm'], ['everydayStatement', 'Occasion', 'everyday', 'statement']];

const blank = () => ({
  name: '', slug: '', status: 'draft', gender: 'mixte', subtitle: { de: 'Eau de Parfum', en: 'Eau de Parfum', fr: 'Eau de Parfum' }, shortDescription: emptyL(), description: emptyL(),
  collectionIds: [], families: [], seasons: [], badges: [], featured: false, images: [], notes: { top: [], heart: [], base: [] },
  profile: { intensity: 3, sillage: 3, longevity: 3, freshWarm: 3, everydayStatement: 3 }, variants: [{ sizeMl: 50, price: 79.9, stock: 0, isDefault: true }], lowStockThreshold: 5, gtin: '', seo: { title: emptyL(), description: emptyL() },
});

const Chips = ({ options, value = [], onChange }) => (
  <div className="d-flex flex-wrap gap-1">{options.map((o) => <button type="button" key={o} className={`btn btn-sm ${value.includes(o) ? 'btn-dark' : 'btn-outline-secondary'}`} onClick={() => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o])}>{o}</button>)}</div>
);

// Notes: one line per note, "German | English | French" (English / French optional)
function NotesField({ label, value = [], onChange }) {
  const [text, setText] = useState(value.map((n) => [n.de, n.en, n.fr].filter(Boolean).join(' | ')).join('\n'));
  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <textarea className="form-control fs-7" rows={3} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => onChange(text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [de, en, fr] = l.split('|').map((s) => s.trim()); return { de, en: en || de, fr: fr || de }; }))} placeholder={'Bergamotte | Bergamot | Bergamote\nRosa Pfeffer | Pink pepper | Poivre rose'} />
    </div>
  );
}

export default function ProductEdit() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [p, setP] = useState(isNew ? blank() : null);
  const [collections, setCollections] = useState([]);
  const [tab, setTab] = useState('general');
  const [saving, setSaving] = useState(false);
  useEffect(() => { adminApi.fetchCollections().then(setCollections); if (!isNew) adminApi.fetchProduct(id).then((x) => setP({ ...blank(), ...x })); }, [id, isNew]);
  if (!p) return <div className="spinner-border spinner-border-sm" />;
  const set = (k) => (v) => setP({ ...p, [k]: v });
  const setVariant = (i, k, v) => setP({ ...p, variants: p.variants.map((x, j) => (j === i ? { ...x, [k]: v } : k === 'isDefault' && v ? { ...x, isDefault: false } : x)) });

  const save = async (e) => {
    e?.preventDefault();
    if (!p.name) { dispatch(notify.toast({ type: 'error', text: 'The product needs a name' })); return; }
    setSaving(true);
    try {
      const body = { ...p, collectionIds: p.collectionIds.map((c) => c._id || c) };
      const r = isNew ? await adminApi.createProduct(body) : await adminApi.saveProduct(id, body);
      dispatch(notify.toast('Product saved'));
      if (isNew) navigate(`/products/${r._id}`, { replace: true }); else setP({ ...blank(), ...r });
    } catch (err) { dispatch(notify.toast({ type: 'error', text: err.message })); }
    setSaving(false);
  };
  const duplicate = async () => { const r = await adminApi.duplicateProduct(id); dispatch(notify.toast('Copy created (draft)')); navigate(`/products/${r._id}`); };
  const remove = async () => { if (!window.confirm(`Delete “${p.name}” permanently? Tip: “Archived” hides it without deleting.`)) return; await adminApi.deleteProduct(id); navigate('/products'); };
  const TABS = [['general', 'General'], ['variants', `Sizes & prices (${p.variants.length})`], ['images', `Images (${p.images.length})`], ['scent', 'Scent'], ['seo', 'SEO']];

  return (
    <form onSubmit={save}>
      <PageHeader back="/products" title={isNew ? 'New product' : p.name} subtitle={!isNew && <a href={`${SHOP_URL}/de/p/${p.slug}`} target="_blank" rel="noreferrer">View in shop ↗</a>}
        actions={<>{!isNew && <><button type="button" className="btn btn-sm btn-outline-dark" onClick={duplicate}>Duplicate</button><button type="button" className="btn btn-sm btn-outline-danger" onClick={remove}>Delete</button></>}<button className="btn btn-sm btn-dark" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button></>} />
      <ul className="nav nav-tabs mb-3">{TABS.map(([k, l]) => <li key={k} className="nav-item"><button type="button" className={`nav-link ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button></li>)}</ul>
      <div className="row g-3">
        <div className="col-xl-8">
          {tab === 'general' && <div className="card"><div className="card-body">
            <div className="row g-3 mb-3">
              <div className="col-md-6"><label className="form-label">Name * <span className="text-muted-2 fw-normal">(same in all languages, e.g. “Intense”)</span></label><input className="form-control" required value={p.name} onChange={(e) => set('name')(e.target.value)} /></div>
              <div className="col-md-6"><label className="form-label">URL <span className="text-muted-2 fw-normal">(auto from the name)</span></label><div className="input-group"><span className="input-group-text fs-8">/p/</span><input className="form-control" value={p.slug} onChange={(e) => set('slug')(e.target.value)} placeholder="intense" /></div></div>
            </div>
            <LocalizedField label="Subtitle" value={p.subtitle} onChange={set('subtitle')} />
            <LocalizedField label="Short description (shown next to the price and in Google)" type="textarea" rows={2} value={p.shortDescription} onChange={set('shortDescription')} />
            <LocalizedField label="Full description" type="rich" value={p.description} onChange={set('description')} />
          </div></div>}

          {tab === 'variants' && <div className="card"><div className="card-body">
            <p className="fs-7 text-muted-2">Prices include VAT. The price per 100 ml is calculated automatically (required in Germany). “Old price” shows a struck-through price and a sale badge.</p>
            <div className="table-responsive"><table className="table">
              <thead><tr><th>Size (ml)</th><th>Price €</th><th>Old price €</th><th>Stock</th><th>SKU</th><th>Default</th><th>€/100 ml</th><th /></tr></thead>
              <tbody>{p.variants.map((v, i) => (
                <tr key={v._id || i}>
                  <td><input type="number" className="form-control form-control-sm" style={{ width: 80 }} value={v.sizeMl} onChange={(e) => setVariant(i, 'sizeMl', e.target.value)} required /></td>
                  <td><input type="number" step="0.01" className="form-control form-control-sm" style={{ width: 100 }} value={v.price} onChange={(e) => setVariant(i, 'price', e.target.value)} required /></td>
                  <td><input type="number" step="0.01" className="form-control form-control-sm" style={{ width: 100 }} value={v.compareAtPrice ?? ''} onChange={(e) => setVariant(i, 'compareAtPrice', e.target.value)} /></td>
                  <td><input type="number" className="form-control form-control-sm" style={{ width: 80 }} value={v.stock} onChange={(e) => setVariant(i, 'stock', e.target.value)} /></td>
                  <td><input className="form-control form-control-sm" style={{ width: 150 }} value={v.sku || ''} onChange={(e) => setVariant(i, 'sku', e.target.value)} placeholder="auto" /></td>
                  <td className="text-center"><input type="radio" className="form-check-input" checked={!!v.isDefault} onChange={() => setVariant(i, 'isDefault', true)} /></td>
                  <td className="fs-8 text-muted-2">{v.sizeMl ? money((v.price / v.sizeMl) * 100) : ''}</td>
                  <td><button type="button" className="btn btn-sm btn-link text-danger" onClick={() => setP({ ...p, variants: p.variants.filter((_, j) => j !== i) })} disabled={p.variants.length === 1}>✕</button></td>
                </tr>
              ))}</tbody>
            </table></div>
            <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setP({ ...p, variants: [...p.variants, { sizeMl: 100, price: 119.9, stock: 0 }] })}>+ Add size</button>
            <div className="row g-3 mt-2">
              <div className="col-md-4"><label className="form-label">Low-stock alert at</label><input type="number" className="form-control" value={p.lowStockThreshold} onChange={(e) => set('lowStockThreshold')(e.target.value)} /></div>
              <div className="col-md-4"><label className="form-label">EAN / GTIN barcode</label><input className="form-control" value={p.gtin || ''} onChange={(e) => set('gtin')(e.target.value)} /><div className="form-text">Improves Google Shopping</div></div>
            </div>
          </div></div>}

          {tab === 'images' && <div className="card"><div className="card-body">
            <p className="fs-7 text-muted-2">The first image is the main image. The second one shows when the mouse is over the product card. Square images (at least 1200 × 1200 px) look best.</p>
            <GalleryEditor images={p.images} onChange={set('images')} altPrefix={`DUFFTY ${p.name}`} />
          </div></div>}

          {tab === 'scent' && <div className="card"><div className="card-body">
            <div className="row g-3">
              <div className="col-md-4"><NotesField label="Top notes" value={p.notes.top} onChange={(v) => setP({ ...p, notes: { ...p.notes, top: v } })} /></div>
              <div className="col-md-4"><NotesField label="Heart notes" value={p.notes.heart} onChange={(v) => setP({ ...p, notes: { ...p.notes, heart: v } })} /></div>
              <div className="col-md-4"><NotesField label="Base notes" value={p.notes.base} onChange={(v) => setP({ ...p, notes: { ...p.notes, base: v } })} /></div>
            </div>
            <p className="form-text mt-0">One note per line: <code>German | English | French</code></p>
            <hr />
            <h6 className="fw-bold">Scent profile (shown as sliders)</h6>
            {PROFILE.map(([k, l, a, b]) => (
              <div key={k} className="row align-items-center mb-2"><div className="col-3 fs-7 fw-semibold">{l}</div><div className="col-2 fs-8 text-muted-2 text-end">{a}</div>
                <div className="col-5"><input type="range" className="form-range" min={1} max={5} value={p.profile[k]} onChange={(e) => setP({ ...p, profile: { ...p.profile, [k]: Number(e.target.value) } })} /></div><div className="col-2 fs-8 text-muted-2">{b}</div></div>
            ))}
            <hr />
            <div className="mb-3"><label className="form-label">Fragrance families (shop filters)</label><Chips options={FAMILIES} value={p.families} onChange={set('families')} /></div>
            <div><label className="form-label">Seasons</label><Chips options={SEASONS} value={p.seasons} onChange={set('seasons')} /></div>
          </div></div>}

          {tab === 'seo' && <div className="card"><div className="card-body">
            <p className="fs-7 text-muted-2">Optional. Empty = generated from the name and short description.</p>
            <LocalizedField label="Google title (max ~60 characters)" value={p.seo?.title} onChange={(v) => setP({ ...p, seo: { ...p.seo, title: v } })} />
            <LocalizedField label="Google description (max ~155 characters)" type="textarea" rows={2} value={p.seo?.description} onChange={(v) => setP({ ...p, seo: { ...p.seo, description: v } })} />
            <div className="border rounded p-3 bg-white"><div className="fs-8 text-success">{SHOP_URL.replace(/^https?:\/\//, '')}/de/p/{p.slug}</div><div style={{ color: '#1a0dab', fontSize: 18 }}>{p.seo?.title?.de || `${p.name} – ${p.subtitle?.de} | DUFFTY Parfums`}</div><div className="fs-7 text-muted-2">{p.seo?.description?.de || p.shortDescription?.de}</div></div>
          </div></div>}
        </div>

        <div className="col-xl-4">
          <div className="card mb-3"><div className="card-header">Visibility</div><div className="card-body">
            <select className="form-select mb-2" value={p.status} onChange={(e) => set('status')(e.target.value)}><option value="active">✅ Active – visible in the shop</option><option value="draft">Draft – hidden</option><option value="archived">Archived – hidden</option></select>
            <Toggle label="Show on the homepage (Best sellers)" checked={p.featured} onChange={set('featured')} />
          </div></div>
          <div className="card mb-3"><div className="card-header">Organisation</div><div className="card-body">
            <label className="form-label">For</label>
            <select className="form-select mb-3" value={p.gender} onChange={(e) => set('gender')(e.target.value)}><option value="homme">Men (Homme)</option><option value="femme">Women (Femme)</option><option value="mixte">Unisex (Mixte)</option></select>
            <label className="form-label">Collections</label>
            {collections.map((c) => { const ids = p.collectionIds.map((x) => x._id || x); return (
              <div key={c._id} className="form-check"><input type="checkbox" className="form-check-input" id={c._id} checked={ids.includes(c._id)} onChange={(e) => set('collectionIds')(e.target.checked ? [...ids, c._id] : ids.filter((x) => x !== c._id))} /><label htmlFor={c._id} className="form-check-label fs-7">{c.name?.de}</label></div>
            ); })}
            <label className="form-label mt-3">Badges</label>
            <Chips options={BADGES} value={p.badges} onChange={set('badges')} />
          </div></div>
          {!isNew && <div className="card"><div className="card-body fs-7 text-muted-2">Sold: <b>{p.salesCount}</b> · Rating: <b>{p.ratingCount ? `★ ${p.ratingAvg} (${p.ratingCount})` : '–'}</b></div></div>}
        </div>
      </div>
      <div className="sticky-actions d-flex justify-content-end gap-2"><button className="btn btn-dark" disabled={saving}>{saving ? 'Saving…' : 'Save product'}</button></div>
    </form>
  );
}
