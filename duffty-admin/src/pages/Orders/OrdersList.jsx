import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useSelector } from 'react-redux';
import { fetchOrders, exportOrders } from '@api/admin.js';
import { money, fmtDateTime, fullName } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import Pagination from '@components/Pagination/Pagination.jsx';
import { OrderStatusBadge, PaymentBadge } from '@components/StatusBadge/StatusBadge.jsx';

const TABS = [['', 'All'], ['paid,processing', 'To ship'], ['awaiting_payment', 'Awaiting payment'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['cancelled,refunded', 'Cancelled'], ['pending', 'Unfinished checkouts']];

export default function OrdersList() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const refreshKey = useSelector((s) => s.notifications.refreshKey);
  const [data, setData] = useState(null);
  const q = { status: params.get('status') || '', search: params.get('search') || '', from: params.get('from') || '', to: params.get('to') || '', page: params.get('page') || 1 };
  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); if (k !== 'page') p.delete('page'); setParams(p, { replace: true }); };
  useEffect(() => { fetchOrders(q).then(setData); }, [params, refreshKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageHeader title="Orders" subtitle={data ? `${data.total} order(s)` : ''} actions={<button type="button" className="btn btn-outline-dark btn-sm" onClick={() => exportOrders(q)}>⇩ Export CSV (Excel)</button>} />
      <ul className="nav nav-tabs mb-3 flex-nowrap overflow-auto">
        {TABS.map(([v, l]) => <li key={l} className="nav-item"><button type="button" className={`nav-link text-nowrap ${q.status === v ? 'active' : ''}`} onClick={() => set('status', v)}>{l}</button></li>)}
      </ul>
      <div className="card">
        <div className="card-body d-flex flex-wrap gap-2 border-bottom">
          <input className="form-control form-control-sm" style={{ maxWidth: 320 }} placeholder="Search number, email, name…" defaultValue={q.search} onKeyDown={(e) => e.key === 'Enter' && set('search', e.target.value)} onBlur={(e) => set('search', e.target.value)} />
          <input type="date" className="form-control form-control-sm" style={{ maxWidth: 160 }} value={q.from} onChange={(e) => set('from', e.target.value)} title="From" />
          <input type="date" className="form-control form-control-sm" style={{ maxWidth: 160 }} value={q.to} onChange={(e) => set('to', e.target.value)} title="To" />
        </div>
        <div className="table-responsive">
          <table className="table table-hover">
            <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Payment</th><th>Status</th><th className="text-end">Total</th></tr></thead>
            <tbody>
              {!data && <tr><td colSpan={7}><span className="spinner-border spinner-border-sm" /></td></tr>}
              {data?.items.length === 0 && <tr><td colSpan={7} className="text-center text-muted-2 py-4">No orders</td></tr>}
              {data?.items.map((o) => (
                <tr key={o._id} onClick={() => navigate(`/orders/${o._id}`)}>
                  <td className="fw-bold">{o.number}</td>
                  <td className="fs-7 text-nowrap">{fmtDateTime(o.createdAt)}</td>
                  <td><div>{fullName(o.shippingAddress)}</div><div className="fs-8 text-muted-2">{o.email} · {o.shippingAddress?.country}</div></td>
                  <td className="fs-7">{o.items.reduce((n, i) => n + i.quantity, 0)} × <span className="text-muted-2">{o.items.map((i) => i.name).join(', ')}</span></td>
                  <td><PaymentBadge payment={o.payment} /></td>
                  <td><OrderStatusBadge status={o.status} /></td>
                  <td className="text-end fw-bold">{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={data?.page} pages={data?.pages} onChange={(p) => set('page', String(p))} />
      </div>
    </>
  );
}
