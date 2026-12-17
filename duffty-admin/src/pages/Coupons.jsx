import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import * as adminApi from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';
import { money, fmtDate } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import Modal from '@components/Modal/Modal.jsx';
import Toggle from '@components/Toggle/Toggle.jsx';

const label = (c) => (c.type === 'percent' ? `${c.value} %` : c.type === 'fixed' ? money(c.value) : 'Free shipping');
const toInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export default function Coupons() {
  const dispatch = useDispatch();
  const [items, setItems] = useState([]);
  const [edit, setEdit] = useState(null);
  const load = () => adminApi.fetchCoupons().then(setItems);
  useEffect(() => { load(); }, []);
  const save = async () => {
    try { const b = { ...edit, maxUses: edit.maxUses || null, startsAt: edit.startsAt || null, endsAt: edit.endsAt || null }; edit._id ? await adminApi.saveCoupon(edit._id, b) : await adminApi.createCoupon(b); setEdit(null); load(); dispatch(notify.toast('Code saved')); } catch (e) { dispatch(notify.toast({ type: 'error', text: e.message })); }
  };
  return (
    <>
      <PageHeader title="Discount codes" subtitle="Codes customers type at checkout. Great for influencers and Instagram campaigns." actions={<button type="button" className="btn btn-dark btn-sm" onClick={() => setEdit({ code: '', type: 'percent', value: 10, minSubtotal: 0, maxUses: '', active: true, description: '' })}>+ New code</button>} />
      <div className="card"><div className="table-responsive"><table className="table table-hover">
        <thead><tr><th>Code</th><th>Discount</th><th>Minimum</th><th>Used</th><th>Valid</th><th>Status</th><th>Note</th></tr></thead>
        <tbody>{items.map((c) => (
          <tr key={c._id} onClick={() => setEdit({ ...c, startsAt: toInput(c.startsAt), endsAt: toInput(c.endsAt) })}>
            <td><code className="fs-6 fw-bold text-dark">{c.code}</code></td><td>{label(c)}</td><td>{c.minSubtotal ? money(c.minSubtotal) : '–'}</td><td>{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ''}</td>
            <td className="fs-7">{c.startsAt || c.endsAt ? `${fmtDate(c.startsAt)} → ${fmtDate(c.endsAt)}` : 'Always'}</td><td>{c.active ? '✅' : '⏸'}</td><td className="fs-7 text-muted-2">{c.description}</td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {edit && (
        <Modal title={edit._id ? `Edit ${edit.code}` : 'New discount code'} size="md" onClose={() => setEdit(null)} footer={<>{edit._id && <button type="button" className="btn btn-link text-danger me-auto" onClick={async () => { if (window.confirm('Delete this code?')) { await adminApi.deleteCoupon(edit._id); setEdit(null); load(); } }}>Delete</button>}<button type="button" className="btn btn-dark" onClick={save}>Save</button></>}>
          <div className="row g-3">
            <div className="col-12"><label className="form-label">Code</label><input className="form-control text-uppercase fw-bold" value={edit.code} onChange={(e) => setEdit({ ...edit, code: e.target.value.toUpperCase().replace(/\s/g, '') })} placeholder="SOMMER15" /></div>
            <div className="col-6"><label className="form-label">Type</label><select className="form-select" value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })}><option value="percent">Percentage</option><option value="fixed">Fixed amount (€)</option><option value="free_shipping">Free shipping</option></select></div>
            {edit.type !== 'free_shipping' && <div className="col-6"><label className="form-label">{edit.type === 'percent' ? 'Percent' : 'Amount €'}</label><input type="number" step="0.01" className="form-control" value={edit.value} onChange={(e) => setEdit({ ...edit, value: Number(e.target.value) })} /></div>}
            <div className="col-6"><label className="form-label">Minimum order €</label><input type="number" className="form-control" value={edit.minSubtotal} onChange={(e) => setEdit({ ...edit, minSubtotal: Number(e.target.value) })} /></div>
            <div className="col-6"><label className="form-label">Max uses (empty = unlimited)</label><input type="number" className="form-control" value={edit.maxUses ?? ''} onChange={(e) => setEdit({ ...edit, maxUses: e.target.value })} /></div>
            <div className="col-6"><label className="form-label">Starts</label><input type="date" className="form-control" value={edit.startsAt || ''} onChange={(e) => setEdit({ ...edit, startsAt: e.target.value })} /></div>
            <div className="col-6"><label className="form-label">Ends</label><input type="date" className="form-control" value={edit.endsAt || ''} onChange={(e) => setEdit({ ...edit, endsAt: e.target.value })} /></div>
            <div className="col-12"><label className="form-label">Internal note</label><input className="form-control" value={edit.description || ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} placeholder="e.g. Influencer @name" /></div>
            <div className="col-12"><Toggle label="Active" checked={edit.active} onChange={(v) => setEdit({ ...edit, active: v })} /></div>
          </div>
        </Modal>
      )}
    </>
  );
}
