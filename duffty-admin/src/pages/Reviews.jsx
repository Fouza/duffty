import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import * as adminApi from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';
import { fmtDate } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import Modal from '@components/Modal/Modal.jsx';
import { Badge } from '@components/StatusBadge/StatusBadge.jsx';

const COLORS = { pending: 'warning', approved: 'success', rejected: 'secondary' };

export default function Reviews() {
  const dispatch = useDispatch();
  const [status, setStatus] = useState('pending');
  const [items, setItems] = useState(null);
  const [reply, setReply] = useState(null);
  const [add, setAdd] = useState(null);
  const [products, setProducts] = useState([]);
  const load = () => adminApi.fetchReviews({ status }).then(setItems);
  useEffect(() => { load(); }, [status]); // eslint-disable-line react-hooks/exhaustive-deps
  const update = async (r, patch, msg) => { await adminApi.saveReview(r._id, patch); load(); dispatch(notify.toast(msg)); };
  const openAdd = async () => { setProducts(await adminApi.fetchProducts()); setAdd({ productId: '', name: '', rating: 5, title: '', body: '', language: 'de', verified: false }); };
  return (
    <>
      <PageHeader title="Reviews" subtitle="New reviews are only shown in the shop after approval." actions={<button type="button" className="btn btn-sm btn-outline-dark" onClick={openAdd}>+ Add a review by hand</button>} />
      <ul className="nav nav-tabs mb-3">{['pending', 'approved', 'rejected', ''].map((s) => <li key={s} className="nav-item"><button type="button" className={`nav-link ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>{s || 'All'}</button></li>)}</ul>
      {!items && <span className="spinner-border spinner-border-sm" />}
      {items?.length === 0 && <p className="text-muted-2">Nothing here 🎉</p>}
      <div className="d-grid gap-3">
        {items?.map((r) => (
          <div key={r._id} className="card"><div className="card-body">
            <div className="d-flex flex-wrap justify-content-between gap-2">
              <div className="d-flex gap-2 align-items-center">{r.productId?.images?.[0] && <img src={r.productId.images[0].url} alt="" className="thumb" />}<div><b>{r.productId?.name}</b> <span className="text-warning">{'★'.repeat(r.rating)}<span className="text-muted-2">{'★'.repeat(5 - r.rating)}</span></span><div className="fs-8 text-muted-2">{r.name}{r.email && ` · ${r.email}`} · {fmtDate(r.createdAt)} · {r.language?.toUpperCase()} {r.verified && '· ✓ verified purchase'}</div></div></div>
              <Badge color={COLORS[r.status]}>{r.status}</Badge>
            </div>
            {r.title && <div className="fw-bold mt-2">{r.title}</div>}
            <p className="mt-1 mb-2">{r.body}</p>
            {r.reply && <div className="bg-light p-2 rounded fs-7 mb-2"><b>Your reply:</b> {r.reply}</div>}
            <div className="d-flex gap-2 flex-wrap">
              {r.status !== 'approved' && <button type="button" className="btn btn-sm btn-success" onClick={() => update(r, { status: 'approved' }, 'Review published')}>✓ Approve</button>}
              {r.status !== 'rejected' && <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => update(r, { status: 'rejected' }, 'Review hidden')}>Reject</button>}
              <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setReply({ ...r, reply: r.reply || '' })}>{r.reply ? 'Edit reply' : 'Reply publicly'}</button>
              <button type="button" className="btn btn-sm btn-link text-danger" onClick={async () => { if (window.confirm('Delete this review?')) { await adminApi.deleteReview(r._id); load(); } }}>Delete</button>
            </div>
          </div></div>
        ))}
      </div>
      {reply && <Modal title="Public reply" size="md" onClose={() => setReply(null)} footer={<button type="button" className="btn btn-dark" onClick={async () => { await update(reply, { reply: reply.reply }, 'Reply saved'); setReply(null); }}>Save reply</button>}>
        <p className="fs-7 text-muted-2">Shown under the review as “Reply from DUFFTY”.</p><textarea className="form-control" rows={4} value={reply.reply} onChange={(e) => setReply({ ...reply, reply: e.target.value })} />
      </Modal>}
      {add && <Modal title="Add a review" size="md" onClose={() => setAdd(null)} footer={<button type="button" className="btn btn-dark" disabled={!add.productId || !add.name} onClick={async () => { await adminApi.createReview(add); setAdd(null); setStatus('approved'); load(); dispatch(notify.toast('Review added')); }}>Add</button>}>
        <p className="fs-7 text-muted-2">For real feedback received by email, Instagram, etc. Only publish genuine reviews.</p>
        <label className="form-label">Product</label><select className="form-select mb-2" value={add.productId} onChange={(e) => setAdd({ ...add, productId: e.target.value })}><option value="">Choose…</option>{products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</select>
        <div className="row g-2"><div className="col-8"><label className="form-label">Name</label><input className="form-control" value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} /></div><div className="col-4"><label className="form-label">Stars</label><select className="form-select" value={add.rating} onChange={(e) => setAdd({ ...add, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></div></div>
        <label className="form-label mt-2">Title</label><input className="form-control" value={add.title} onChange={(e) => setAdd({ ...add, title: e.target.value })} />
        <label className="form-label mt-2">Text</label><textarea className="form-control" rows={3} value={add.body} onChange={(e) => setAdd({ ...add, body: e.target.value })} />
      </Modal>}
    </>
  );
}
