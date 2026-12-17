import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useDispatch } from 'react-redux';
import * as adminApi from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';
import { money } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import { Badge } from '@components/StatusBadge/StatusBadge.jsx';

const STATUS_COLOR = { active: 'success', draft: 'secondary', archived: 'dark' };

// Inline edit: change a price or stock and press Enter / leave the field
function QuickInput({ value, onSave, step = '0.01', width = 90 }) {
  const [v, setV] = useState(value ?? '');
  useEffect(() => setV(value ?? ''), [value]);
  const save = () => { if (String(v) !== String(value ?? '')) onSave(v === '' ? null : Number(v)); };
  return <input type="number" step={step} className="form-control form-control-sm" style={{ width }} value={v} onChange={(e) => setV(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} onClick={(e) => e.stopPropagation()} />;
}

export default function ProductsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [q, setQ] = useState({ status: '', search: '', lowStock: '' });
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState([]);
  const load = () => adminApi.fetchProducts(q).then(setItems);
  useEffect(() => { load(); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = async (p, v, body) => {
    try { const r = await adminApi.patchVariant(p._id, v._id, body); setItems((xs) => xs.map((x) => (x._id === r._id ? r : x))); dispatch(notify.toast('Saved')); } catch (e) { dispatch(notify.toast({ type: 'error', text: e.message })); }
  };
  const bulk = async (status) => { await adminApi.bulkProductStatus(sel, status); setSel([]); load(); dispatch(notify.toast(`${sel.length} product(s) updated`)); };

  return (
    <>
      <PageHeader title="Products" subtitle="Tip: change prices and stock directly in the table, then press Enter." actions={<>
        <button type="button" className="btn btn-outline-dark btn-sm" onClick={adminApi.exportProducts}>⇩ Export CSV</button>
        <Link to="/products/new" className="btn btn-dark btn-sm">+ New product</Link>
      </>} />
      <div className="card">
        <div className="card-body d-flex flex-wrap gap-2 border-bottom align-items-center">
          <input className="form-control form-control-sm" style={{ maxWidth: 280 }} placeholder="Search name or SKU…" onKeyDown={(e) => e.key === 'Enter' && setQ({ ...q, search: e.target.value })} onBlur={(e) => setQ({ ...q, search: e.target.value })} />
          <select className="form-select form-select-sm" style={{ maxWidth: 160 }} value={q.status} onChange={(e) => setQ({ ...q, status: e.target.value })}><option value="">All statuses</option><option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option></select>
          <div className="form-check ms-2"><input type="checkbox" className="form-check-input" id="ls" checked={q.lowStock === 'true'} onChange={(e) => setQ({ ...q, lowStock: e.target.checked ? 'true' : '' })} /><label htmlFor="ls" className="form-check-label fs-7">Low stock only</label></div>
          {sel.length > 0 && <div className="ms-auto d-flex gap-2 align-items-center fs-7"><b>{sel.length} selected</b>
            <button type="button" className="btn btn-sm btn-outline-success" onClick={() => bulk('active')}>Publish</button>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => bulk('draft')}>Unpublish</button>
            <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => bulk('archived')}>Archive</button></div>}
        </div>
        <div className="table-responsive">
          <table className="table table-hover">
            <thead><tr><th style={{ width: 30 }}><input type="checkbox" className="form-check-input" checked={items?.length > 0 && sel.length === items.length} onChange={(e) => setSel(e.target.checked ? items.map((p) => p._id) : [])} /></th><th>Product</th><th>Status</th><th>Size</th><th>Price €</th><th>Old price €</th><th>Stock</th><th>Sold</th><th>Rating</th></tr></thead>
            <tbody>
              {!items && <tr><td colSpan={9}><span className="spinner-border spinner-border-sm" /></td></tr>}
              {items?.map((p) => p.variants.map((v, k) => (
                <tr key={v._id} onClick={() => navigate(`/products/${p._id}`)} className={k > 0 ? 'border-top-0' : ''}>
                  {k === 0 ? <>
                    <td rowSpan={p.variants.length} onClick={(e) => e.stopPropagation()}><input type="checkbox" className="form-check-input" checked={sel.includes(p._id)} onChange={(e) => setSel(e.target.checked ? [...sel, p._id] : sel.filter((x) => x !== p._id))} /></td>
                    <td rowSpan={p.variants.length}><div className="d-flex gap-2 align-items-center">{p.images?.[0] && <img src={p.images[0].url} alt="" className="thumb" />}<div><div className="fw-bold">{p.name}</div><div className="fs-8 text-muted-2">{p.gender} · {(p.badges || []).join(', ')}</div></div></div></td>
                    <td rowSpan={p.variants.length}><Badge color={STATUS_COLOR[p.status]}>{p.status}</Badge>{p.featured && <div className="fs-8 text-muted-2 mt-1">★ homepage</div>}</td>
                  </> : null}
                  <td className="fs-7 text-nowrap">{v.sizeMl} ml<div className="fs-8 text-muted-2">{v.sku}</div></td>
                  <td><QuickInput value={v.price} onSave={(price) => patch(p, v, { price })} /></td>
                  <td><QuickInput value={v.compareAtPrice} onSave={(compareAtPrice) => patch(p, v, { compareAtPrice })} /></td>
                  <td><div className="d-flex align-items-center gap-1"><QuickInput value={v.stock} step="1" width={70} onSave={(stock) => patch(p, v, { stock })} />{v.stock <= (p.lowStockThreshold ?? 5) && <span title="Low stock">{v.stock <= 0 ? '⛔' : '⚠'}</span>}</div></td>
                  {k === 0 ? <><td rowSpan={p.variants.length} className="fs-7">{p.salesCount}</td><td rowSpan={p.variants.length} className="fs-7 text-nowrap">{p.ratingCount ? `★ ${p.ratingAvg} (${p.ratingCount})` : '–'}</td></> : null}
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="fs-8 text-muted-2 mt-2">Prices include 19 % VAT. “Old price” shows the price struck through (sale). {money(0) && ''}</p>
    </>
  );
}
