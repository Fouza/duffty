import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDispatch } from 'react-redux';
import { fetchCustomer, saveCustomer } from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';
import { money, fmtDate, fullName } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import { OrderStatusBadge } from '@components/StatusBadge/StatusBadge.jsx';

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [c, setC] = useState(null);
  const [notes, setNotes] = useState('');
  useEffect(() => { fetchCustomer(id).then((x) => { setC(x); setNotes(x.notes || ''); }); }, [id]);
  if (!c) return <div className="spinner-border spinner-border-sm" />;
  const a = c.address || {};
  return (
    <>
      <PageHeader back="/customers" title={fullName(c) || c.email} subtitle={`${c.isGuest ? 'Guest' : 'Account'} · customer since ${fmtDate(c.createdAt)} · language ${c.language?.toUpperCase()}`} actions={<a className="btn btn-sm btn-outline-dark" href={`mailto:${c.email}`}>✉ Email</a>} />
      <div className="row g-3">
        <div className="col-xl-8"><div className="card"><div className="card-header">Orders ({c.orders.length})</div>
          <div className="table-responsive"><table className="table table-hover"><tbody>
            {c.orders.map((o) => <tr key={o._id} onClick={() => navigate(`/orders/${o._id}`)}><td className="fw-semibold">{o.number}</td><td className="fs-7">{fmtDate(o.createdAt)}</td><td><OrderStatusBadge status={o.status} /></td><td className="fs-7 text-muted-2">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}</td><td className="text-end fw-semibold">{money(o.total)}</td></tr>)}
          </tbody></table></div></div></div>
        <div className="col-xl-4">
          <div className="card mb-3"><div className="card-body">
            <div className="d-flex justify-content-around text-center"><div><div className="fs-4 fw-bold">{c.ordersCount}</div><div className="fs-8 text-muted-2">orders</div></div><div><div className="fs-4 fw-bold">{money(c.totalSpent)}</div><div className="fs-8 text-muted-2">spent</div></div><div><div className="fs-4 fw-bold">{money(c.ordersCount ? c.totalSpent / c.ordersCount : 0)}</div><div className="fs-8 text-muted-2">average</div></div></div>
          </div></div>
          <div className="card mb-3"><div className="card-header">Contact</div><div className="card-body fs-7"><a href={`mailto:${c.email}`}>{c.email}</a>{c.phone && <div>☎ {c.phone}</div>}<div className="mt-2">{a.street}<br />{a.zip} {a.city}<br />{a.country}</div></div></div>
          <div className="card"><div className="card-header">Internal notes</div><div className="card-body"><textarea className="form-control mb-2" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Preferences, VIP, allergies…" /><button type="button" className="btn btn-sm btn-outline-dark" onClick={async () => { await saveCustomer(id, { notes }); dispatch(notify.toast('Saved')); }}>Save</button></div></div>
        </div>
      </div>
    </>
  );
}
