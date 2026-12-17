import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import * as adminApi from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';
import { money, fmtDateTime, fullName } from '@helpers/format.js';
import { NEXT_ACTIONS, ACTION_LABEL } from '@helpers/orderStatus.js';
import { printDocument } from '@helpers/print.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import Modal from '@components/Modal/Modal.jsx';
import { OrderStatusBadge, PaymentBadge } from '@components/StatusBadge/StatusBadge.jsx';

function Address({ a = {} }) {
  return <div className="fs-7">{fullName(a)}<br />{a.company && <>{a.company}<br /></>}{a.street}{a.street2 && <>, {a.street2}</>}<br />{a.zip} {a.city}<br />{a.country}{a.phone && <><br />☎ {a.phone}</>}</div>;
}

export default function OrderDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const refreshKey = useSelector((s) => s.notifications.refreshKey);
  const [o, setO] = useState(null);
  const [settings, setSettings] = useState(null);
  const [carriers, setCarriers] = useState(['DHL']);
  const [action, setAction] = useState(null);
  const [form, setForm] = useState({ note: '', carrier: 'DHL', number: '', url: '', notify: true });
  const [note, setNote] = useState('');
  const [editAddr, setEditAddr] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => adminApi.fetchOrder(id).then((x) => { setO(x); setNote(x.internalNote || ''); }), [id]);
  useEffect(() => { load(); }, [load, refreshKey]);
  useEffect(() => { adminApi.fetchSettings().then(setSettings).catch(() => {}); adminApi.fetchCarriers().then(setCarriers).catch(() => {}); }, []);
  if (!o) return <div className="spinner-border spinner-border-sm" />;

  const run = async (fn, msg) => { setBusy(true); try { await fn(); await load(); dispatch(notify.toast(msg)); setAction(null); } catch (e) { dispatch(notify.toast({ type: 'error', text: e.message })); } setBusy(false); };
  const doStatus = () => run(() => adminApi.setOrderStatus(id, { status: action, note: form.note, notify: form.notify, tracking: action === 'shipped' ? { carrier: form.carrier, number: form.number, url: form.url } : undefined }), 'Order updated');
  const actions = NEXT_ACTIONS[o.status] || [];
  const canRefund = o.payment.status === 'paid' && !['refunded'].includes(o.status);

  return (
    <>
      <PageHeader back="/orders" title={<>Order {o.number} <OrderStatusBadge status={o.status} /></>} subtitle={`${fmtDateTime(o.createdAt)} · ${o.language?.toUpperCase()} shop`}
        actions={<>
          {actions.map((a) => <button key={a} type="button" className={`btn btn-sm ${a === 'cancelled' ? 'btn-outline-danger' : 'btn-dark'}`} onClick={() => { setForm({ ...form, note: '', notify: a !== 'processing' }); setAction(a); }}>{ACTION_LABEL[a]}</button>)}
          <div className="btn-group">
            <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => printDocument(o, settings, 'invoice')}>🖨 Invoice</button>
            <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => printDocument(o, settings, 'packing')}>Packing slip</button>
          </div>
        </>} />
      <div className="row g-3">
        <div className="col-xl-8">
          <div className="card mb-3">
            <div className="card-header">Items</div>
            <div className="table-responsive"><table className="table">
              <tbody>{o.items.map((i) => (
                <tr key={i.sku}><td style={{ width: 56 }}>{i.image && <img src={i.image} alt="" className="thumb" />}</td><td><div className="fw-semibold">{i.name} · {i.sizeMl} ml</div><div className="fs-8 text-muted-2">SKU {i.sku}</div></td><td className="text-nowrap">{money(i.unitPrice)} × {i.quantity}</td><td className="text-end fw-semibold">{money(i.lineTotal)}</td></tr>
              ))}</tbody>
            </table></div>
            <div className="card-body border-top">
              <div className="ms-auto" style={{ maxWidth: 320 }}>
                <div className="d-flex justify-content-between"><span>Subtotal</span><span>{money(o.subtotal)}</span></div>
                {o.discount > 0 && <div className="d-flex justify-content-between"><span>Discount {o.couponCode && <code>{o.couponCode}</code>}</span><span>−{money(o.discount)}</span></div>}
                <div className="d-flex justify-content-between"><span>Shipping · {o.shippingMethod?.name}</span><span>{money(o.shipping)}</span></div>
                <div className="d-flex justify-content-between fw-bold fs-5 border-top mt-2 pt-2"><span>Total</span><span>{money(o.total)}</span></div>
                <div className="fs-8 text-muted-2 text-end">incl. {o.vatRate} % VAT {money(o.vatAmount)}</div>
              </div>
            </div>
          </div>
          <div className="card mb-3">
            <div className="card-header d-flex justify-content-between align-items-center">Payment <PaymentBadge payment={o.payment} /></div>
            <div className="card-body fs-7">
              <div>Method: <b>{o.payment.method === 'stripe' ? 'Online (Stripe: card, PayPal, Klarna…)' : 'Bank transfer (Vorkasse)'}</b></div>
              {o.payment.paidAt && <div>Paid: {fmtDateTime(o.payment.paidAt)}</div>}
              {o.payment.stripePaymentIntentId && <div>Stripe: <a href={`https://dashboard.stripe.com/payments/${o.payment.stripePaymentIntentId}`} target="_blank" rel="noreferrer">{o.payment.stripePaymentIntentId} ↗</a></div>}
              {o.status === 'awaiting_payment' && <div className="alert alert-warning py-2 mt-2 mb-0">Check your bank account for a transfer with reference <b>{o.number}</b> of <b>{money(o.total)}</b>, then click “Mark as paid”. Unpaid orders are cancelled automatically after 14 days.</div>}
              {canRefund && <button type="button" className="btn btn-sm btn-outline-danger mt-3" onClick={() => setAction('refund')}>Refund order</button>}
            </div>
          </div>
          <div className="card">
            <div className="card-header">Timeline</div>
            <ul className="list-group list-group-flush">
              {[...o.timeline].reverse().map((t, k) => <li key={k} className="list-group-item fs-7 d-flex gap-3"><span className="text-muted-2 text-nowrap">{fmtDateTime(t.at)}</span><span className="flex-grow-1"><b>{t.status}</b>{t.note && ` – ${t.note}`}</span><span className="text-muted-2">{t.by}</span></li>)}
            </ul>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="card mb-3">
            <div className="card-header">Customer</div>
            <div className="card-body fs-7">
              {o.customer ? <Link to={`/customers/${o.customer._id}`} className="fw-semibold">{fullName(o.customer) || o.email}</Link> : <b>{o.email}</b>}
              <div><a href={`mailto:${o.email}?subject=${encodeURIComponent(`Ihre Bestellung ${o.number}`)}`}>{o.email}</a></div>
              {o.customer && <div className="text-muted-2">{o.customer.ordersCount} order(s) · {money(o.customer.totalSpent)} spent · {o.customer.isGuest ? 'guest' : 'account'}</div>}
              {o.customerNote && <div className="alert alert-info py-2 mt-2 mb-0">💬 {o.customerNote}</div>}
            </div>
          </div>
          <div className="card mb-3">
            <div className="card-header d-flex justify-content-between">Shipping address <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setEditAddr({ ...o.shippingAddress })}>Edit</button></div>
            <div className="card-body"><Address a={o.shippingAddress} />
              {o.tracking?.number && <div className="mt-3 fs-7">📦 {o.tracking.carrier} <b>{o.tracking.number}</b>{o.tracking.url && <> · <a href={o.tracking.url} target="_blank" rel="noreferrer">track ↗</a></>}</div>}
            </div>
          </div>
          <div className="card mb-3"><div className="card-header">Billing address</div><div className="card-body"><Address a={o.billingAddress} /></div></div>
          <div className="card mb-3">
            <div className="card-header">Internal note (not visible to the customer)</div>
            <div className="card-body"><textarea className="form-control mb-2" rows={3} value={note} onChange={(e) => setNote(e.target.value)} /><button type="button" className="btn btn-sm btn-outline-dark" onClick={() => run(() => adminApi.saveOrderNote(id, note), 'Note saved')}>Save note</button></div>
          </div>
          <div className="card"><div className="card-header">Emails</div><div className="card-body d-flex gap-2 flex-wrap">
            <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => run(() => adminApi.resendOrderEmail(id, 'confirmation'), 'Confirmation re-sent')}>Re-send confirmation</button>
            {o.tracking?.number && <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => run(() => adminApi.resendOrderEmail(id, 'shipped'), 'Shipping email re-sent')}>Re-send shipping email</button>}
          </div></div>
        </div>
      </div>

      {action && action !== 'refund' && (
        <Modal title={ACTION_LABEL[action]} onClose={() => setAction(null)} size="md" footer={<button type="button" className={`btn ${action === 'cancelled' ? 'btn-danger' : 'btn-dark'}`} disabled={busy || (action === 'shipped' && !form.number)} onClick={doStatus}>{ACTION_LABEL[action]}</button>}>
          {action === 'shipped' && (
            <div className="row g-2 mb-3">
              <div className="col-4"><label className="form-label">Carrier</label><select className="form-select" value={form.carrier} onChange={(e) => setForm({ ...form, carrier: e.target.value })}>{carriers.map((c) => <option key={c}>{c}</option>)}<option value="Other">Other</option></select></div>
              <div className="col-8"><label className="form-label">Tracking number *</label><input className="form-control" autoFocus value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} /></div>
              {form.carrier === 'Other' && <div className="col-12"><label className="form-label">Tracking URL</label><input className="form-control" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} /></div>}
            </div>
          )}
          {action === 'paid' && <p className="fs-7">Confirm that <b>{money(o.total)}</b> has arrived on your bank account. The customer receives a payment confirmation.</p>}
          {action === 'cancelled' && <p className="fs-7">The reserved stock is put back and the discount code is freed. {o.payment.status === 'paid' && <b className="text-danger">This order is paid: use “Refund” to give the money back.</b>}</p>}
          <label className="form-label">Note (internal, optional)</label>
          <input className="form-control mb-3" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          {['shipped', 'cancelled'].includes(action) && <div className="form-check"><input type="checkbox" className="form-check-input" id="notify" checked={form.notify} onChange={(e) => setForm({ ...form, notify: e.target.checked })} /><label htmlFor="notify" className="form-check-label fs-7">Email the customer</label></div>}
        </Modal>
      )}
      {action === 'refund' && (
        <Modal title="Refund order" onClose={() => setAction(null)} size="md" footer={<button type="button" className="btn btn-danger" disabled={busy} onClick={() => run(() => adminApi.refundOrder(id, { restock: form.notify }), 'Order refunded')}>Refund {money(o.total)}</button>}>
          <p className="fs-7">{o.payment.method === 'stripe' ? 'The full amount is refunded to the customer through Stripe (card, PayPal, Klarna…).' : 'Bank transfer: send the money back from your bank account manually. This only marks the order as refunded.'}</p>
          <div className="form-check"><input type="checkbox" className="form-check-input" id="restock" checked={form.notify} onChange={(e) => setForm({ ...form, notify: e.target.checked })} /><label htmlFor="restock" className="form-check-label fs-7">Put the items back in stock</label></div>
        </Modal>
      )}
      {editAddr && (
        <Modal title="Edit shipping address" onClose={() => setEditAddr(null)} size="md" footer={<button type="button" className="btn btn-dark" onClick={() => run(() => adminApi.saveOrderAddress(id, editAddr), 'Address saved').then(() => setEditAddr(null))}>Save</button>}>
          <div className="row g-2">
            {[['firstName', 'First name', 6], ['lastName', 'Last name', 6], ['company', 'Company', 12], ['street', 'Street', 12], ['street2', 'Address line 2', 12], ['zip', 'ZIP', 4], ['city', 'City', 8], ['country', 'Country (DE, FR…)', 6], ['phone', 'Phone', 6]].map(([k, l, c]) => (
              <div key={k} className={`col-${c}`}><label className="form-label">{l}</label><input className="form-control" value={editAddr[k] || ''} onChange={(e) => setEditAddr({ ...editAddr, [k]: e.target.value })} /></div>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
